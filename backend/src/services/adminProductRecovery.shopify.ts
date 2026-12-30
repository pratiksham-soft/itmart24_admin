import axios from "axios";
import fs from "fs";
import path from "path";
import csv from "csv-parser";
import { createHash } from "crypto";
import { SHOPIFY_CONFIG } from "../config/shopify";
import type { MediaRecoveryGateway, RecoveryFile } from "./adminProductMediaRecovery.service";
import type { CategoryRecoveryGateway } from "./adminProductCategoryRecovery.service";
import type { recoveryIdentity, validateCategorySelection } from "./adminProductRecovery.service";

const fail = (message: string) => Object.assign(new Error(message), { status: 503 });
const canonical = (x: any): any => Array.isArray(x) ? x.map(canonical) : x instanceof Date ? x.toISOString() : x && typeof x === "object"
  ? Object.fromEntries(Object.keys(x).sort().map(k => [k, canonical(x[k])])) : x;
const hash = (x: any) => createHash("sha256").update(JSON.stringify(canonical(x))).digest("hex");
type MappingRow = { top_category: string; subcategory: string; final_category: string; collection_title: string; collection_handle: string };
export function loadVerifiedCategoryMappings(): Promise<MappingRow[]> {
  return new Promise((resolve, reject) => {
    const rows: MappingRow[] = [];
    fs.createReadStream(path.resolve(__dirname, "../../imports/category-collections.csv"))
      .on("error", reject).pipe(csv({ mapHeaders: ({ header }) => header.replace(/^\uFEFF/, "") }))
      .on("data", row => rows.push(row)).on("error", reject).on("end", () => resolve(rows));
  });
}
const productFields = `id title handle vendor status descriptionHtml productType category{id name fullName} tags seo{title description}
 options{id name values} variants(first:100){nodes{id title price compareAtPrice sku barcode taxable inventoryQuantity inventoryPolicy selectedOptions{name value} inventoryItem{id tracked requiresShipping}}pageInfo{hasNextPage}}
 images(first:100){nodes{id url altText}pageInfo{hasNextPage}}media(first:100){nodes{id mediaContentType status}pageInfo{hasNextPage}}
 collections(first:100){nodes{id handle title}pageInfo{hasNextPage}}
 metafields(first:100){nodes{id namespace key type value compareDigest}pageInfo{hasNextPage}}`;
const fileFields = `id alt fileStatus ... on MediaImage{image{url}preview{image{url}}} ... on Video{preview{image{url}}sources{url mimeType}}`;

/** Transport dependencies are injectable; tests never import real credentials or call providers. */
export function createAdminRecoveryShopifyGateway(options: {
  request?: (query: string, variables: Record<string, any>) => Promise<any>;
  upload?: (target: any, buffer: Buffer, filename: string, mime: string) => Promise<void>;
  mappings?: () => Promise<MappingRow[]>;
} = {}): MediaRecoveryGateway & CategoryRecoveryGateway {
  const request = options.request || (async (query: string, variables: Record<string, any>) => {
    const response = await axios.post(`https://${SHOPIFY_CONFIG.STORE_DOMAIN}/admin/api/${SHOPIFY_CONFIG.API_VERSION}/graphql.json`,
      { query, variables }, { headers: { "X-Shopify-Access-Token": SHOPIFY_CONFIG.ACCESS_TOKEN }, timeout: 30000, maxRedirects: 0 });
    if (response.headers["x-shopify-api-version"] !== SHOPIFY_CONFIG.API_VERSION || response.data?.errors?.length) throw fail("Shopify could not confirm the configured recovery API contract.");
    return response.data.data;
  });
  const upload = options.upload || (async (target: any, buffer: Buffer, filename: string, mime: string) => {
    if (new URL(target.url).protocol !== "https:") throw fail("Invalid staged-upload target.");
    const form = new FormData();
    for (const parameter of target.parameters) form.append(parameter.name, parameter.value);
    form.append("file", new Blob([new Uint8Array(buffer)], { type: mime }), filename);
    const response = await fetch(target.url, { method: "POST", body: form, redirect: "error" });
    if (!response.ok) throw fail("Staged recovery upload did not complete.");
  });
  let mappingPromise: Promise<MappingRow[]> | undefined;
  const mappings = () => mappingPromise ||= (options.mappings || loadVerifiedCategoryMappings)();
  const checked = (value: any, name: string) => {
    if (!value || value.userErrors?.length) throw fail(`Shopify ${name} was not confirmed.`);
    return value;
  };
  const capabilities = async (kind: "media" | "category") => {
    const d = await request(`query RecoveryCapabilities{fileInput:__type(name:"FileCreateInput"){inputFields{name}}fileUpdate:__type(name:"FileUpdateInput"){inputFields{name}}metafieldInput:__type(name:"MetafieldsSetInput"){inputFields{name}}}`, {});
    const includes = (input: any, field: string) => input?.inputFields?.some((f: any) => f.name === field);
    if (kind === "media" ? !includes(d.fileInput, "duplicateResolutionMode") || !includes(d.fileUpdate, "referencesToAdd")
      : !includes(d.metafieldInput, "compareDigest")) throw fail("Required conditional/idempotent recovery capability is unavailable.");
  };
  const readProduct = async (identity: ReturnType<typeof recoveryIdentity>) => {
    const d = await request(`query RecoveryProduct($id:ID!){product(id:$id){${productFields}}}`, { id: identity.gid });
    const p = d.product;
    if (!p || p.id !== identity.gid || p.status !== "ACTIVE") throw fail("Shopify recovery target is not the active authoritative product.");
    for (const key of ["variants", "images", "media", "collections", "metafields"]) if (p[key]?.pageInfo?.hasNextPage !== false) throw fail("Shopify protected recovery baseline is incomplete.");
    const custom = Object.fromEntries(p.metafields.nodes.filter((m: any) => m.namespace === "custom").map((m: any) => [m.key, m]));
    if (custom.product_id?.value !== identity.productId || custom.vendor_id?.value !== identity.vendorId) throw fail("Shopify product/vendor association does not match authoritative recovery linkage.");
    return p;
  };
  const file = (x: any): RecoveryFile => {
    if (!x || !/^gid:\/\/shopify\/(?:MediaImage|Video)\/[1-9]\d*$/.test(x.id)) throw fail("Invalid recovery file identity.");
    return { id: x.id, url: x.image?.url || x.sources?.find((s: any) => s.url)?.url || null,
      previewUrl: x.preview?.image?.url || x.image?.url || null, status: x.fileStatus, marker: x.alt };
  };
  const protectedMediaHash = (p: any) => { const x = structuredClone(p); delete x.media; delete x.images; return hash(x); };
  return {
    verifyProduct: async identity => { await capabilities("media"); await readProduct(identity); },
    findFile: async (filename, marker) => {
      if (!/^recovery-[a-f0-9]{64}\.[a-z]+$/.test(filename)) throw fail("Invalid durable recovery filename.");
      const d = await request(`query RecoverFileByFilename($query:String!){files(first:2,query:$query){nodes{${fileFields}}pageInfo{hasNextPage}}}`, { query: `filename:${filename}` });
      if (d.files.pageInfo.hasNextPage || d.files.nodes.length > 1 || d.files.nodes.some((f: any) => f.alt !== marker)) throw fail("Recovery file lookup is ambiguous or belongs to another operation.");
      return d.files.nodes[0] ? file(d.files.nodes[0]) : null;
    },
    readFile: async id => {
      const d = await request(`query RecoveryFile($id:ID!){node(id:$id){... on MediaImage{id alt fileStatus image{url}preview{image{url}}}... on Video{id alt fileStatus preview{image{url}}sources{url mimeType}}}}`, { id });
      const result = file(d.node); if (result.id !== id) throw fail("Recovery file readback identity mismatch."); return result;
    },
    uploadFile: async input => {
      const staged = await request(`mutation RecoveryStage($input:[StagedUploadInput!]!){stagedUploadsCreate(input:$input){stagedTargets{url resourceUrl parameters{name value}}userErrors{field message}}}`,
        { input: [{ resource: input.contentType, filename: input.filename, mimeType: input.mimeType, httpMethod: "POST", fileSize: String(input.buffer.length) }] });
      const target = checked(staged.stagedUploadsCreate, "staged upload").stagedTargets?.[0];
      if (!target?.resourceUrl) throw fail("No staged recovery resource was returned.");
      await upload(target, input.buffer, input.filename, input.mimeType);
      const created = await request(`mutation RecoveryFileCreate($files:[FileCreateInput!]!){fileCreate(files:$files){files{${fileFields}}userErrors{field message}}}`,
        { files: [{ filename: input.filename, originalSource: target.resourceUrl, contentType: input.contentType, alt: input.marker, duplicateResolutionMode: "RAISE_ERROR" }] });
      const result = checked(created.fileCreate, "file creation").files;
      if (result?.length !== 1) throw fail("Recovery file creation returned an ambiguous result.");
      return file(result[0]);
    },
    ensureProductFile: async (identity, remote) => {
      const before = await readProduct(identity);
      if (before.media.nodes.some((m: any) => m.id === remote.id)) return true;
      const d = await request(`mutation RecoveryFileReference($files:[FileUpdateInput!]!){fileUpdate(files:$files){files{id}userErrors{field message}}}`,
        { files: [{ id: remote.id, referencesToAdd: [identity.gid] }] });
      checked(d.fileUpdate, "product-file association");
      const after = await readProduct(identity);
      const retained = (key: "media" | "images") => {
        const oldIds = before[key].nodes.map((m: any) => m.id);
        return after[key].nodes.filter((m: any) => oldIds.includes(m.id));
      };
      if (protectedMediaHash(after) !== protectedMediaHash(before) || hash(retained("media")) !== hash(before.media.nodes)
        || hash(retained("images")) !== hash(before.images.nodes)) throw fail("Unrelated product information or existing media changed during recovery.");
      return after.media.nodes.some((m: any) => m.id === remote.id);
    },
    resolveCategory: async selection => {
      await capabilities("category");
      const rows = (await mappings()).filter(r => r.top_category === selection.categoryName && r.subcategory === selection.subCategoryName && r.final_category === selection.subSubCategoryName);
      if (rows.length !== 1 || !/^[a-z0-9-]+$/.test(rows[0].collection_handle)) throw fail("The selected category has no unambiguous verified collection mapping.");
      const row = rows[0];
      const d = await request(`query RecoveryCategoryMapping($handle:String!){collectionByHandle(handle:$handle){id handle title ruleSet{appliedDisjunctively rules{column relation condition conditionObject{... on CollectionRuleMetafieldCondition{metafieldDefinition{id namespace key}}}}}}metafieldDefinitions(ownerType:PRODUCT,namespace:"custom",key:"type_multiple",first:2){nodes{id type{name}}pageInfo{hasNextPage}}}`, { handle: row.collection_handle });
      const collection = d.collectionByHandle, definitions = d.metafieldDefinitions;
      const rule = collection?.ruleSet?.rules?.[0];
      if (definitions?.pageInfo?.hasNextPage || definitions?.nodes?.length !== 1 || definitions.nodes[0].type.name !== "list.single_line_text_field"
        || !collection || collection.handle !== row.collection_handle || collection.title !== row.collection_title || collection.ruleSet?.rules?.length !== 1
        || rule.column !== "PRODUCT_METAFIELD_DEFINITION" || rule.relation !== "EQUALS" || rule.condition !== row.collection_title
        || rule.conditionObject?.metafieldDefinition?.id !== definitions.nodes[0].id
        || rule.conditionObject.metafieldDefinition.namespace !== "custom" || rule.conditionObject.metafieldDefinition.key !== "type_multiple") {
        throw fail("The existing smart collection/category definition does not match the verified catalog contract.");
      }
      return { productType: selection.categoryName, values: [row.collection_title], handle: row.collection_handle,
        collectionId: collection.id, definitionId: definitions.nodes[0].id };
    },
    readCategory: async identity => {
      const p = await readProduct(identity), managed = new Set((await mappings()).map(r => r.collection_handle));
      const classification = p.metafields.nodes.find((m: any) => m.namespace === "custom" && m.key === "type_multiple");
      const x = structuredClone(p); delete x.productType;
      x.metafields.nodes = x.metafields.nodes.filter((m: any) => !(m.namespace === "custom" && m.key === "type_multiple"));
      x.collections.nodes = x.collections.nodes.filter((c: any) => !managed.has(c.handle));
      return { productType: p.productType, classification: { value: classification?.value ?? null, type: classification?.type ?? null, digest: classification?.compareDigest ?? null },
        collectionHandles: p.collections.nodes.filter((c: any) => managed.has(c.handle)).map((c: any) => c.handle).sort(), protectedHash: hash(x) };
    },
    updateProductType: async (identity, productType) => {
      const d = await request(`mutation RecoveryProductType($product:ProductUpdateInput!){productUpdate(product:$product){product{id productType}userErrors{field message}}}`, { product: { id: identity.gid, productType } });
      checked(d.productUpdate, "product type");
    },
    setClassification: async (identity, value, compareDigest) => {
      const d = await request(`mutation RecoveryClassification($metafields:[MetafieldsSetInput!]!){metafieldsSet(metafields:$metafields){metafields{id key type value compareDigest}userErrors{field message code}}}`,
        { metafields: [{ ownerId: identity.gid, namespace: "custom", key: "type_multiple", type: "list.single_line_text_field", value, compareDigest }] });
      checked(d.metafieldsSet, "conditional category classification");
    },
  };
}
