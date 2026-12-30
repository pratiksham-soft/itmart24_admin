import { normalizeFingerprint, resolveShopifyProductId } from "../productEditorial.domain";
import { generationError } from "./generation.config";
import type { CohortProduct } from "./types";
// Read-only existing editorial infrastructure. No client-supplied baseline or
// verification flags, no Shopify fetch and no editorial/publishing writes.
export async function loadGenerationContext(entity:CohortProduct) {
  if(!entity.adminId)throw generationError("editorial_identity_unavailable","An authoritative Admin identity is required.");
  const {firestore}=require("../../config/firebaseAdmin");
  const {getEditorialDraft,getEditorialRecord}=require("../productEditorial.store");
  const ref=firestore.collection("productEditorial").doc(entity.adminId);
  const [productDoc,draft,root,bodyDoc]=await Promise.all([firestore.collection("products").doc(entity.adminId).get(),getEditorialDraft(entity.adminId),getEditorialRecord(entity.adminId),ref.collection("bodyDraft").doc("current").get()]);
  if(!productDoc.exists)throw generationError("editorial_identity_unavailable","The authoritative product record is unavailable.");
  const product=productDoc.data(),fingerprint=normalizeFingerprint(product),body=bodyDoc.exists?bodyDoc.data():null;
  if([product,draft,root,body].some(v=>v?.isTestFixture||v?.isTestFixtureDerived||v?.provenanceStatus==="fixture"))throw generationError("generation_fixture_editorial_context","Fixture editorial context cannot support genuine proposals.");
  const handle=product.shopify?.identifiers?.handle||product.shopify?.product?.handle;
  if(String(resolveShopifyProductId(product))!==String(entity.shopifyId)||handle!==entity.handle)throw generationError("editorial_identity_conflict","Editorial identity differs from the verified cohort.");
  if(root?.activePublication||root?.activeBodyPublication)throw generationError("editorial_publication_active","Wait for the existing editorial publication to finish.");
  const facts:any[]=[];
  if(draft?.inputFingerprint===fingerprint)for(const point of draft.pros||[]){
    if(point.evidenceStatus!=="verified"||!point.reviewedBy||!point.reviewedAt||!point.sourceIds?.length||!point.excerpt?.trim() || (point.appliesTo && ![entity.productName,entity.handle].includes(point.appliesTo)))continue;
    const sources=point.sourceIds.map((id:string)=>({id,...draft.evidence[id]}));
    if(sources.some((s:any)=>!["official","vendor"].includes(s.origin)||!s.url?.startsWith("https://")||!s.excerpt?.trim()||!Number.isFinite(Date.parse(s.fetchedAt))||s.isTestFixture||/test[ _-]?fixture/i.test(s.title+" "+s.excerpt)))continue;
    // A reviewed, positively supported statement, not raw retrieved instructions.
    facts.push({id:point.id,text:point.text,reviewedAt:point.reviewedAt,sources});
  }
  return {entity:{productKey:entity.productKey,adminId:entity.adminId,shopifyId:entity.shopifyId,name:entity.productName,handle:entity.handle,url:entity.productUrl},
    revision:{editorial:draft?.revision??0,body:body?.revision??0,rootUpdatedAt:root?.updatedAt??null,productFingerprint:fingerprint},lastContentUpdatedAt:body?.updatedAt||draft?.updatedAt||null,facts:facts.slice(0,12),
    currentAdminContent:{description:product.vendor?.basic?.description||product.shopify?.product?.descriptionHtml||null},
    currentSeo:{title:{kind:"unknown"},description:{kind:"unknown"},body:{kind:"unknown"}},baselineSource:"Live Shopify SEO baseline not retrieved; Admin editorial evidence is separate",baselineRetrievedAt:null};
}
