import { shopifyGraphQL } from "./shopifyHttp";
import { Attempt, Snapshot, fail, hashObject, serializeProsConsForShopify } from "./productEditorial.domain";

export const baselineToken = (s: Snapshot) => hashObject({ exists: s.exists, type: s.type, value: s.value, compareDigest: s.compareDigest });
const query = `query EditorialProduct($id: ID!) {
  product(id: $id) { id status onlineStoreUrl metafield(namespace: "custom", key: "pros_cons") { id type value compareDigest } }
  metafieldDefinitions(ownerType: PRODUCT, namespace: "custom", key: "pros_cons", first: 1) { nodes { type { name } } }
}`;
export async function readShopifySnapshot(productId: number): Promise<Snapshot> {
  const response = await shopifyGraphQL.post("", { query, variables: { id: `gid://shopify/Product/${productId}` } }, { timeout: 15000 });
  if (response.data?.errors?.length) fail("Shopify could not read the existing assessment. Check API version, permissions and retry.", 502);
  const result = response.data?.data, p = result?.product;
  if (!p) fail("Shopify product was not found or is inaccessible.", 502);
  const mf = p.metafield;
  // An unknown existing definition must never be silently migrated.
  const type = mf?.type || result.metafieldDefinitions?.nodes?.[0]?.type?.name || process.env.PROS_CONS_METAFIELD_TYPE || "multi_line_text_field";
  if (mf && (typeof mf.compareDigest !== "string" || typeof mf.value !== "string")) fail("Shopify returned an incomplete assessment baseline. Publication is unavailable.", 502);
  return { shopifyProductId: productId, type, value: mf?.value || "", compareDigest: mf?.compareDigest || null, exists: !!mf, status: p.status, onlineStoreUrl: p.onlineStoreUrl || null, retrievedAt: new Date().toISOString() };
}
export function serializeForType(pros: Array<{ text: string }>, cons: Array<{ text: string }>, type: string) {
  if (type === "multi_line_text_field") return serializeProsConsForShopify(pros, cons);
  if (type === "rich_text_field") {
    const children = [];
    for (const [heading, points] of [["Pros", pros], ["Cons", cons]] as const) if (points.length) {
      children.push({ type: "paragraph", children: [{ type: "text", value: heading, bold: true }] });
      children.push({ type: "list", listType: "unordered", children: points.map(p => ({ type: "list-item", children: [{ type: "text", value: p.text }] })) });
    }
    return JSON.stringify({ type: "root", children });
  }
  return fail(`The existing assessment type (${type}) requires a supported serializer. Its content has been preserved.`, 409);
}
export async function writeShopifyAttempt(attempt: Attempt) {
  const response = await shopifyGraphQL.post("", {
    query: `mutation EditorialAssessment($metafields: [MetafieldsSetInput!]!) { metafieldsSet(metafields: $metafields) { metafields { id key namespace value type compareDigest } userErrors { field message code } } }`,
    variables: { metafields: [{ ownerId: `gid://shopify/Product/${attempt.shopifyProductId}`, namespace: "custom", key: "pros_cons", type: attempt.type, value: attempt.serializedPayload, compareDigest: attempt.baseline.compareDigest }] },
  }, { timeout: 15000 });
  if (response.data?.errors?.length) fail("Shopify could not confirm the assessment write. Retry the original publication to reconcile it.", 502);
  const result = response.data?.data?.metafieldsSet;
  if (result?.userErrors?.length) {
    const conflict = result.userErrors.some((e: any) => /digest|compare|stale/i.test(`${e.code} ${e.message}`));
    fail(conflict ? "Shopify content changed during publication. Reload and review the new baseline." : "Shopify rejected the assessment. Check its metafield definition and retry.", conflict ? 409 : 422);
  }
  if (!result?.metafields?.some((m: any) => m.namespace === "custom" && m.key === "pros_cons" && m.value === attempt.serializedPayload && m.type === attempt.type)) fail("Shopify did not confirm the intended assessment value. Retry to reconcile.", 502);
}
export const publicationMessage = (s: Snapshot) => s.status === "DRAFT" ? "Pros & Cons saved to Shopify. This product is still a draft." : s.status === "ACTIVE" && s.onlineStoreUrl ? "Pros & Cons published to the product page." : "Pros & Cons saved to Shopify. Public availability follows the product's publication settings.";
