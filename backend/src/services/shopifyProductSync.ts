import { shopifyRest } from "./shopifyHttp";
import { buildShopifyProductPayload } from "./shopifyProductMapper";
import { setProductMetafields } from "./shopifyMetafields";
import { firestore } from "../config/firebase";
import {
  resolveBodySyncDecision,
  validateNoCreateExistingTarget, authoritativeProduct, bodyProductCreationEligible,
  type BodyProductCreationIntent,
  type BodySyncDecisionHandle,
} from "./productEditorial.body.service";
const SHOPIFY_DRY_RUN = false;

const toProductGid = (productId: number) =>
  `gid://shopify/Product/${productId}`;

/* A 2xx status is not success by itself: the application response must carry no
   errors and an explicit product identity matching the dispatched target. */
const validateWrittenProductResponse = (
  response: any,
  requestTarget: number | null,
): { productId: number; httpStatus: number } => {
  const httpStatus = response?.status;
  if (!Number.isInteger(httpStatus) || httpStatus < 200 || httpStatus >= 300) {
    throw Object.assign(new Error(`Shopify did not return a successful status (${String(httpStatus)}).`), { status: 502 });
  }
  const data = response?.data;
  if (!data || typeof data !== "object") {
    throw Object.assign(new Error("Shopify response payload is missing."), { status: 502 });
  }
  if (Array.isArray(data.errors) && data.errors.length > 0) {
    throw Object.assign(new Error("Shopify response contains application errors."), { status: 502 });
  }
  if (data.error) {
    throw Object.assign(new Error("Shopify response contains an application error."), { status: 502 });
  }
  const product = data.product;
  if (!product || typeof product !== "object") {
    throw Object.assign(new Error("Shopify response is missing the product object."), { status: 502 });
  }
  const productId = product.id;
  if (typeof productId !== "number" || !Number.isSafeInteger(productId) || productId <= 0) {
    throw Object.assign(new Error("Shopify response is missing a concrete product identity."), { status: 502 });
  }
  if (requestTarget != null && productId !== requestTarget) {
    throw Object.assign(new Error(`Shopify response product identity ${productId} does not match the coordinated target ${requestTarget}.`), { status: 409 });
  }
  return { productId, httpStatus };
};

const normalizeText = (value: unknown) => {
  if (typeof value !== "string") {
    if (value === null || value === undefined) {
      return "";
    }

    return String(value).trim();
  }

  return value.trim();
};

const normalizeOptionalUrl = (value: unknown) => {
  const text = normalizeText(value);
  return text || null;
};

const resolveShopifyProductType = (
  basic: Record<string, unknown>
) => {
  const mainCategory = normalizeText(
    basic.categoryName ?? basic.category
  );
  const selectedFinalCategory = normalizeTextList(
    basic.subSubCategories
  )[0];

  if (
    mainCategory.toLowerCase() === "digital services" &&
    selectedFinalCategory
  ) {
    return selectedFinalCategory;
  }

  return mainCategory;
};

const normalizeTextList = (value: unknown): string[] => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => {
      if (typeof item === "string") {
        return item.trim();
      }

      if (item && typeof item === "object") {
        const record = item as Record<string, unknown>;
        return normalizeText(
          record.name ??
            record.label ??
            record.title ??
            record.value
        );
      }

      return normalizeText(item);
    })
    .filter(Boolean);
};

const normalizeFeatureItems = (
  value: unknown
): Array<{ name: string; description: string }> => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => {
      if (typeof item === "string") {
        const name = item.trim();
        return name ? { name, description: "" } : null;
      }

      if (item && typeof item === "object") {
        const record = item as Record<string, unknown>;
        const name = normalizeText(record.name ?? record.title ?? record.label);
        const description = normalizeText(
          record.description ?? record.value ?? record.text
        );

        if (!name && !description) {
          return null;
        }

        return {
          name: name || description,
          description: name ? description : "",
        };
      }

      const name = normalizeText(item);
      return name ? { name, description: "" } : null;
    })
    .filter(
      (item): item is { name: string; description: string } => Boolean(item)
    );
};

const buildFeaturesText = (features: Array<{ name: string; description: string }>) =>
  features
    .map((feature) =>
      feature.description
        ? `${feature.name} - ${feature.description}`
        : feature.name
    )
    .join("\n");

const buildPlansText = (plans: unknown) => {
  if (!Array.isArray(plans)) {
    return "";
  }

  return plans
    .map((plan, index) => {
      if (!plan || typeof plan !== "object") {
        return null;
      }

      const record = plan as Record<string, unknown>;
      const segments = [
        normalizeText(record.name),
        normalizeText(record.introPrice),
        normalizeText(record.introTerm),
      ].filter(Boolean);

      const customFields = Array.isArray(record.customFields)
        ? record.customFields
        : [];
      const customValues = Array.isArray(record.customValues)
        ? record.customValues
        : [];
      const customSegments = customFields
        .map((field, customIndex) => {
          const fieldText =
            typeof field === "string"
              ? field.trim()
              : field && typeof field === "object"
                ? normalizeText(
                    (field as Record<string, unknown>).label ??
                      (field as Record<string, unknown>).name ??
                      (field as Record<string, unknown>).title
                  )
                : "";
          const valueText = normalizeText(customValues[customIndex]);

          if (!fieldText || !valueText) {
            return "";
          }

          return `${fieldText}: ${valueText}`;
        })
        .filter(Boolean);

      if (segments.length === 0 && customSegments.length === 0) {
        return null;
      }

      return [segments.join(" "), ...customSegments].join("\n");
    })
    .filter(Boolean)
    .join("\n");
};

const resolveVendorName = async (product: any) => {
  const inlineVendorName = normalizeText(
    product.vendorResolved?.businessName ??
      product.businessName ??
      product.shopify?.product?.vendor
  );

  if (inlineVendorName) {
    return inlineVendorName;
  }

  const vendorId = normalizeText(product.vendorId);

  if (!vendorId) {
    return "";
  }

  try {
    const vendorProfileSnap = await firestore
      .collection("vendor_profile")
      .doc(vendorId)
      .get();

    if (!vendorProfileSnap.exists) {
      return "";
    }

    const vendorProfile = vendorProfileSnap.data() ?? {};

    return normalizeText(
      vendorProfile.businessName ??
        vendorProfile.business_name ??
        vendorProfile.vendorName
    );
  } catch (error) {
    console.error("Failed to resolve vendor profile name", error);
    return "";
  }
};

const normalizeProductForShopify = (product: any) => {
  const basic = product.vendor?.basic ?? product.basic ?? {};
  const pricing =
    product.vendor?.productPlanPricing ??
    product.vendor?.pricing ??
    product.pricing ??
    {};
  const media = product.vendor?.media ?? product.media ?? {};
  const verification =
    product.vendor?.verification ??
    product.verification ??
    {};
  const features = normalizeFeatureItems(
    product.vendor?.features ?? product.features
  );

  return {
    ...product,
    basic: {
      productName: normalizeText(basic.productName),
      category: normalizeText(
        basic.categoryName ?? basic.category ?? product.basic?.category
      ),
      shopifyProductType: resolveShopifyProductType(basic),
      description: normalizeText(
        basic.description ?? product.basic?.description
      ),
    },
    pricing: {
      ...pricing,
      affiliateUrl: normalizeOptionalUrl(pricing.affiliateUrl),
      plans: Array.isArray(pricing.plans) ? pricing.plans : [],
    },
    media: {
      ...media,
      thumbnailUrl: normalizeOptionalUrl(media.thumbnailUrl),
    },
    verification,
    features,
    metafieldsPayload: {
      featuresText: buildFeaturesText(features),
      plansText: buildPlansText(pricing.plans),
      affiliateUrl: normalizeOptionalUrl(pricing.affiliateUrl),
      thumbnailUrl: normalizeOptionalUrl(media.thumbnailUrl),
      typeMultiple: normalizeTextList(basic.subSubCategories),
      keywords: normalizeTextList(basic.keywords),
      verified:
        typeof verification.productVerified === "boolean"
          ? verification.productVerified
          : null,
      verifiedVendorLinkBadge:
        typeof verification.productLinkVerified === "boolean"
          ? verification.productLinkVerified
          : null,
      sponsored:
        typeof verification.isSponsored === "boolean"
          ? verification.isSponsored
          : null,
      supportResponseSlaBadge:
        typeof verification.supportResponseVerified === "boolean"
          ? verification.supportResponseVerified
          : null,
      refundClarityBadge:
        typeof verification.refundClarityVerified === "boolean"
          ? verification.refundClarityVerified
          : null,
      vendorId: normalizeText(product.vendorId),
      vendorProfileUrl: normalizeOptionalUrl(product.vendor_profile_url),
      productId: normalizeText(product.id),
    },
  };
};

type ShopifySyncResult = {
  action:
    | "created"
    | "updated"
    | "unlisted"
    | "skipped"
    | "skipped-no-product"
    | "skipped-existing-product";
  shopifyProductId: number | null;
  shopifyGraphqlId: string | null;
  handle: string | null;
};

const fetchPublicationIds = async () => {
  const publicationIds: string[] = [];
  let cursor: string | null = null;
  let hasNextPage = true;

  while (hasNextPage) {
    const response: any = await shopifyRest.post("/graphql.json", {
      query: `
        query FetchPublications($first: Int!, $after: String) {
          publications(first: $first, after: $after) {
            nodes {
              id
            }
            pageInfo {
              hasNextPage
              endCursor
            }
          }
        }
      `,
      variables: {
        first: 50,
        after: cursor,
      },
    });

    const graphQLErrors = response.data?.errors ?? [];
    if (graphQLErrors.length) {
      throw new Error(
        `Shopify publications query failed: ${graphQLErrors
          .map((error: any) => error.message)
          .join(", ")}`
      );
    }

    const connection: any = response.data?.data?.publications;
    const nodes = Array.isArray(connection?.nodes) ? connection.nodes : [];

    nodes.forEach((node: any) => {
      if (node?.id) {
        publicationIds.push(String(node.id));
      }
    });

    hasNextPage = Boolean(connection?.pageInfo?.hasNextPage);
    cursor = connection?.pageInfo?.endCursor ?? null;
  }

  return Array.from(new Set(publicationIds));
};

const normalizeImageUrlForCompare = (value: unknown) =>
  normalizeText(value).replace(/^https?:/i, "").split("?")[0];

const getProductImageUrls = (product: any) => {
  const urls: string[] = [];
  const gallery = Array.isArray(product.media?.gallery)
    ? product.media.gallery
    : [];

  gallery.forEach((item: any) => {
    if (item?.type && item.type !== "image") {
      return;
    }

    const imageUrl = normalizeOptionalUrl(item?.url || item?.previewUrl);
    if (imageUrl) {
      urls.push(imageUrl);
    }
  });

  const seen = new Set<string>();
  return urls.filter((url) => {
    const key = normalizeImageUrlForCompare(url);
    if (!key || seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
};

const syncProductImages = async (
  shopifyProductId: number,
  imageUrls: string[]
) => {
  if (!imageUrls.length) {
    return null;
  }

  const imagesResponse = await shopifyRest.get(
    `/products/${shopifyProductId}/images.json`,
    {
      params: {
        fields: "id,src,position",
      },
    }
  );
  const images = Array.isArray(imagesResponse.data?.images)
    ? imagesResponse.data.images
    : [];
  let firstImage = null;

  for (let index = 0; index < imageUrls.length; index += 1) {
    const imageUrl = imageUrls[index];
    const position = index + 1;
    const targetUrl = normalizeImageUrlForCompare(imageUrl);
    const existingImage = images.find(
      (image: any) => normalizeImageUrlForCompare(image?.src) === targetUrl
    );

    if (existingImage?.id) {
      if (existingImage.position !== position) {
        await shopifyRest.put(
          `/products/${shopifyProductId}/images/${existingImage.id}.json`,
          {
            image: {
              id: existingImage.id,
              position,
            },
          }
        );
      }

      if (index === 0) {
        firstImage = existingImage;
      }

      continue;
    }

    const createResponse = await shopifyRest.post(
      `/products/${shopifyProductId}/images.json`,
      {
        image: {
          src: imageUrl,
          position,
        },
      }
    );

    if (index === 0) {
      firstImage = createResponse.data?.image ?? null;
    }
  }

  return firstImage;
};

const publishProductToAllPublications = async (shopifyProductId: number) => {
  const publicationIds = await fetchPublicationIds();

  if (!publicationIds.length) {
    return;
  }

  const response = await shopifyRest.post("/graphql.json", {
    query: `
      mutation PublishProduct($id: ID!, $input: [PublicationInput!]!) {
        publishablePublish(id: $id, input: $input) {
          userErrors {
            field
            message
          }
        }
      }
    `,
    variables: {
      id: toProductGid(shopifyProductId),
      input: publicationIds.map((publicationId) => ({ publicationId })),
    },
  });

  const graphQLErrors = response.data?.errors ?? [];
  if (graphQLErrors.length) {
    throw new Error(
      `Shopify publication failed: ${graphQLErrors
        .map((error: any) => error.message)
        .join(", ")}`
    );
  }

  const userErrors = response.data?.data?.publishablePublish?.userErrors ?? [];
  const blockingErrors = userErrors.filter(
    (error: any) => !/already|has already been taken|exists/i.test(error?.message ?? "")
  );

  if (blockingErrors.length) {
    throw new Error(
      `Shopify publication failed: ${blockingErrors
        .map((error: any) => error.message)
        .join(", ")}`
    );
  }
};

/**
 * 🔐 Safety guard — NEVER allow dry-run in production
 */
if (process.env.NODE_ENV === "production") {
  if (SHOPIFY_DRY_RUN) {
    throw new Error(
      "SHOPIFY_DRY_RUN must be false in production"
    );
  }
}

/**
 * Extract numeric Shopify product ID safely
 */
const extractNumericId = (id: any): number => {
  if (!id) {
    throw new Error("Shopify Product ID is missing");
  }

  // REST API returns numeric ID
  if (typeof id === "number" && !isNaN(id)) {
    return id;
  }

  // GraphQL GID → extract numeric
  if (typeof id === "string") {
    const numericId = Number(id.split("/").pop());
    if (!numericId || isNaN(numericId)) {
      throw new Error(`Invalid Shopify GID received: ${id}`);
    }
    return numericId;
  }

  throw new Error(`Unsupported Shopify Product ID type: ${typeof id}`);
};

const unpublishProductFromAllPublications = async (
  productGid: string
) => {
  // 1️⃣ Get all publications where product is published
  const queryPublications = `
    query GetPublications($id: ID!) {
      node(id: $id) {
        ... on Product {
          publications(first: 50) {
            edges {
              node {
                id
                name
              }
            }
          }
        }
      }
    }
  `;

  const publicationsRes = await shopifyRest.post(
    "/graphql.json",
    {
      query: queryPublications,
      variables: { id: productGid },
    }
  );

  const publications =
    publicationsRes.data?.data?.node?.publications
      ?.edges ?? [];

  if (!publications.length) {
    return;
  }

  // 2️⃣ Unpublish from EACH publication
  const mutation = `
    mutation Unpublish(
      $id: ID!
      $publicationId: ID!
    ) {
      publishableUnpublish(
        id: $id
        input: { publicationId: $publicationId }
      ) {
        userErrors {
          field
          message
        }
      }
    }
  `;

  for (const pub of publications) {
    const res = await shopifyRest.post(
      "/graphql.json",
      {
        query: mutation,
        variables: {
          id: productGid,
          publicationId: pub.node.id,
        },
      }
    );

    const errors =
      res.data?.data?.publishableUnpublish
        ?.userErrors;

    if (errors?.length) {
      throw new Error(
        `Failed to unpublish from ${pub.node.name}: ` +
        errors.map((e: any) => e.message).join(", ")
      );
    }
  }
};


/**
 * Sync product to Shopify based on status
 */
type ShopifyApiStatus = "active" | "draft";

export const syncProductWithShopify = async ({
  product,
  shopifyApiStatus,
  allowCreate = false,
  creationIntent = "newVendorProduct",
}: {
  product: any;
  shopifyApiStatus: ShopifyApiStatus;
  allowCreate?: boolean;
  creationIntent?: BodyProductCreationIntent;
}) => {
  if (shopifyApiStatus !== "active" && shopifyApiStatus !== "draft") throw new Error("Invalid shopifyApiStatus.");
  const productDocId = product?.id;
  const requestedIdentity = validateNoCreateExistingTarget(product ?? {},true).shopifyProductId;
  product = await authoritativeProduct(productDocId);
  let shopifyProductId = validateNoCreateExistingTarget(product,true).shopifyProductId;
  if (requestedIdentity !== shopifyProductId) throw new Error("Caller product identity differs from current authoritative linkage.");
  const isActive = shopifyApiStatus === "active";
  const createRequested = isActive && shopifyProductId === null && allowCreate === true;
  if (isActive && shopifyProductId === null && (!createRequested || !bodyProductCreationEligible(product, creationIntent))) throw new Error("Missing existing target; this product is not authorized for explicit new-listing creation.");
  const bodyOmitDecision = await resolveBodySyncDecision(productDocId,{id:0,name:"sync",mode:"sync"},
    {expectedShopifyProductId:shopifyProductId,allowCreate:createRequested,creationIntent});
  shopifyProductId = bodyOmitDecision.shopifyProductId ?? null;
  const currentProduct = bodyOmitDecision.authoritativeProduct;
  if (!currentProduct) throw new Error("Authoritative synchronization product is unavailable.");
  let normalizedProduct: ReturnType<typeof normalizeProductForShopify>;
  try {
    normalizedProduct = {...normalizeProductForShopify({...currentProduct,id:productDocId}),vendorName:await resolveVendorName(currentProduct)};
  } catch (error) {
    try { await bodyOmitDecision.completeNoDispatch?.("preDispatchFailure"); await bodyOmitDecision.resolveWriteGuard?.(); await bodyOmitDecision.releaseLease?.(); } catch {}
    throw error;
  }
  let localPersistence = false;
  const persistSynchronization = async (target:number,handle:string|null) => {
    localPersistence = true;
    await firestore.runTransaction(async tx => {
      const ref = firestore.collection("products").doc(productDocId), snap = await tx.get(ref);
      if (!snap.exists) throw new Error("Product disappeared before synchronization persistence.");
      const current = snap.data() as Record<string,any>;
      if (validateNoCreateExistingTarget(current,false).shopifyProductId !== target) throw new Error("Product linkage changed before synchronization persistence.");
      tx.set(ref,{...current,shopifyProductId:target,shopify:{...current.shopify,productId:target,graphqlId:toProductGid(target),...(handle?{handle}:{}),shopifyStatus:shopifyApiStatus,syncAction:createRequested?"created":"updated",syncedAt:new Date().toISOString()}});
    });
    localPersistence = false;
  };
  const resolveBodyCoordination = async () => {
    try {
      if (!await bodyOmitDecision.resolveWriteGuard?.()) throw new Error("Synchronization completion could not be durably resolved.");
    } finally {
      try { await bodyOmitDecision.releaseLease?.(); } catch {}
    }
  };

  /* Only a persisted pre-dispatch lifecycle may authorize no-dispatch. If the
     dispatch boundary was already entered the store rejects this transition and
     the guard is retained. */
  const completeNoDispatchCoordination = async (reason: "noExistingTarget" | "existingTargetNoUpdate" | "noActiveStatus" | "preDispatchFailure") => {
    if (!bodyOmitDecision.completeNoDispatch) return;
    try { await bodyOmitDecision.completeNoDispatch(reason); } catch { await abortBodyCoordination(); return; }
    await resolveBodyCoordination();
  };

  const executeProductMutation = async (payload: Record<string, unknown>) => {
    if (!bodyOmitDecision.executeProductMutation) throw new Error("An authoritative product coordination context is required before dispatch.");
    return bodyOmitDecision.executeProductMutation(payload);
  };

  /* On failure only the lease is expired. The persistent guard is preserved so
     an uncertain/partial remote outcome cannot be cleared by ordinary cleanup. */
  const abortBodyCoordination = async () => {
    try { if (bodyOmitDecision.releaseLease) await bodyOmitDecision.releaseLease(); } catch {}
  };

  console.log("[Shopify Sync]");
  console.log("Product ID:", shopifyProductId);
  console.log("Requested Shopify Status:", shopifyApiStatus);
  console.log("Will Activate:", isActive);
  console.log(">>> FINAL DECISION: setting Shopify product to", shopifyApiStatus);


  if (
    shopifyApiStatus !== "active" &&
    shopifyApiStatus !== "draft"
  ) {
    throw new Error(
      `Invalid shopifyApiStatus received: ${shopifyApiStatus}`
    );
  }

  if (
    shopifyApiStatus === "draft" &&
    !shopifyProductId
  ) {
    console.log(
      "Skipping unlist: No Shopify product exists yet"
    );
    await completeNoDispatchCoordination("noExistingTarget");
    return { action: "skipped-no-product" };
  }


  /* ================= TEXT BUILDERS ================= */

  const {
    featuresText,
    plansText,
    affiliateUrl,
    thumbnailUrl,
    typeMultiple,
    keywords,
    verified,
    verifiedVendorLinkBadge,
    sponsored,
    supportResponseSlaBadge,
    refundClarityBadge,
    vendorId,
    vendorProfileUrl,
    productId,
  } = normalizedProduct.metafieldsPayload;


  let payload: ReturnType<typeof buildShopifyProductPayload>;
  try { payload = buildShopifyProductPayload(normalizedProduct, { omitBodyHtml: bodyOmitDecision.omitBodyHtml }); }
  catch (error) { await completeNoDispatchCoordination("preDispatchFailure"); throw error; }
  payload.product.status = shopifyApiStatus;

  /* ---------- UPDATE ACTIVE/DRAFT ---------- */
  if (shopifyProductId) {
    try {
      const updatePayload = {
        product: {
          ...payload.product,
          id: shopifyProductId,
        },
      };

      console.log("🧪 SHOPIFY DRY RUN — UPDATE PAYLOAD");
      console.log("URL:", `/products/${shopifyProductId}.json`);
      console.log("BODY:", JSON.stringify(updatePayload, null, 2));

      let updatedProductHandle: string | null = typeof payload.product.handle === "string" ? payload.product.handle : null;

      if (!SHOPIFY_DRY_RUN) {
        const updateResponse = await executeProductMutation(updatePayload);
        updatedProductHandle =
          updateResponse.data?.product?.handle ?? updatedProductHandle;
      }

      await setProductMetafields({
        shopifyProductId,
        featuresText,
        plansText,
        affiliateUrl,
        thumbnailUrl,
        typeMultiple,
        keywords,
        verified,
        verifiedVendorLinkBadge,
        sponsored,
        supportResponseSlaBadge,
        refundClarityBadge,
        vendorId,
        vendorProfileUrl,
        productId,
        publishStatus: shopifyApiStatus,
      });

      await syncProductImages(shopifyProductId, getProductImageUrls(normalizedProduct));

      if (shopifyApiStatus === "draft") {
        await unpublishProductFromAllPublications(
          toProductGid(shopifyProductId)
        );
      } else {
        await publishProductToAllPublications(shopifyProductId);
      }

      await persistSynchronization(shopifyProductId,updatedProductHandle);
      await resolveBodyCoordination();
      return {
        action: shopifyApiStatus === "draft" ? "unlisted" : "updated",
        shopifyProductId,
        shopifyGraphqlId: toProductGid(shopifyProductId),
        handle: updatedProductHandle,
      };
    } catch (err: any) {
      console.error("SHOPIFY UPDATE ERROR");
      console.error("URL:", err.config?.url);
      console.error("METHOD:", err.config?.method);
      console.error("STATUS:", err.response?.status);
      console.error("RESPONSE:", err.response?.data);
      try { await bodyOmitDecision.recordAuxiliaryFailure?.(localPersistence); } catch {}
      await abortBodyCoordination();
      throw err;
    }
  }

  /* ---------- CREATE ACTIVE ---------- */
  if (isActive) {
    if (!allowCreate) {
      await abortBodyCoordination();
      throw new Error(
        "Shopify product is missing for this item. Please create/sync it from vendor_portal first."
      );
    }

    if (shopifyProductId) {
      await completeNoDispatchCoordination("existingTargetNoUpdate");
      return {
        action: "skipped-existing-product",
        shopifyProductId,
        shopifyGraphqlId: toProductGid(shopifyProductId),
        handle: payload.product.handle ?? null,
      };
    }
    try {
      const response = await executeProductMutation(payload);
      const createdId = response.data.product.id;

      console.log("Shopify CREATE productId:", createdId);

      await setProductMetafields({
        shopifyProductId: createdId,
        featuresText,
        plansText,
        affiliateUrl,
        thumbnailUrl,
        typeMultiple,
        keywords,
        verified,
        verifiedVendorLinkBadge,
        sponsored,
        supportResponseSlaBadge,
        refundClarityBadge,
        vendorId,
        vendorProfileUrl,
        productId,
        publishStatus: shopifyApiStatus,
      });

      await syncProductImages(createdId, getProductImageUrls(normalizedProduct));

      await publishProductToAllPublications(createdId);

      await persistSynchronization(createdId,response.data.product.handle ?? null);
      await resolveBodyCoordination();
      return {
        action: "created",
        shopifyProductId: createdId,
        shopifyGraphqlId: toProductGid(createdId),
        handle: response.data.product.handle,
      };
    } catch (err: any) {
      console.error("SHOPIFY CREATE ERROR");
      console.error("URL:", err.config?.url);
      console.error("METHOD:", err.config?.method);
      console.error("STATUS:", err.response?.status);
      console.error("RESPONSE:", err.response?.data);
      try { await bodyOmitDecision.recordAuxiliaryFailure?.(localPersistence); } catch {}
      await abortBodyCoordination();
      throw err;
    }
  }

  /* ================= FALLBACK ================= */

  await completeNoDispatchCoordination("noActiveStatus");
  return {
    action: "skipped",
    shopifyProductId: null,
    shopifyGraphqlId: null,
    handle: null,
  };
};

export const getShopifyProductHandle = async (shopifyProductId: number) => {
  const response = await shopifyRest.get(`/products/${shopifyProductId}.json`, {
    params: {
      fields: "id,handle",
    },
  });

  const handle = response.data?.product?.handle;

  if (typeof handle !== "string" || !handle.trim()) {
    throw new Error("Shopify product handle is missing after activation.");
  }

  return handle.trim();
};
