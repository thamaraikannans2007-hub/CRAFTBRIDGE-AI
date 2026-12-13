import { apiClient } from "./apiClient";
import { aiRequestHeaders } from "./idempotency";

export type ImageVariant = "original" | "enhanced";
export type ImageEnhancementOperation = "auto" | "restore" | "upscale" | "low_light";

export interface ProductImageRecord {
  id: number;
  product: number;
  original_image_url: string;
  enhanced_image_url: string;
  listing_image_url: string;
  selected_variant: ImageVariant;
  image_type: string;
  processing_status: "pending" | "processing" | "completed" | "failed";
  original_metadata: Record<string, unknown>;
  enhanced_metadata: Record<string, unknown>;
  created_at: string;
}

interface ProductWithImages {
  images: ProductImageRecord[];
}

export interface ArtisanProductOption {
  id: number;
  title: string;
}

interface ProductListResponse {
  results: ArtisanProductOption[];
}

export async function getArtisanProducts() {
  const { data } = await apiClient.get<ArtisanProductOption[] | ProductListResponse>("/products/");
  return Array.isArray(data) ? data : data.results;
}

const IMAGE_ENHANCEMENT_TIMEOUT_MS = 250_000;
const IMAGE_ENHANCEMENT_POLL_INTERVAL_MS = 2_000;

interface EnhancementJobStatus {
  id: number;
  status: "processing" | "succeeded" | "failed";
  error_code: string;
  error_message: string;
  result_payload: Record<string, unknown>;
}

interface EnhancementJobListResponse {
  results?: EnhancementJobStatus[];
}

interface EnhancementResponse {
  success: boolean;
  status: "processing" | "succeeded" | "failed";
  job_id: number;
  original_image_url: string;
  enhanced_image_url: string;
  processing_time: number;
  image?: ProductImageRecord;
}

export async function getProductImages(productId: number) {
  const { data } = await apiClient.get<ProductWithImages>(`/products/${productId}/`);
  return data.images;
}

export async function getActiveProductImageEnhancementJob(imageId: number) {
  const { data } = await apiClient.get<EnhancementJobStatus[] | EnhancementJobListResponse>("/ai/jobs/", {
    params: { kind: "image_enhancement", status: "processing", product_image: imageId },
  });
  const jobs = Array.isArray(data) ? data : data.results || [];
  return jobs[0]?.id ?? null;
}

export async function waitForProductImageEnhancement(
  jobId: number,
  productId: number,
  imageId: number,
) {
  const deadline = Date.now() + IMAGE_ENHANCEMENT_TIMEOUT_MS;
  while (Date.now() < deadline) {
    await new Promise((resolve) => window.setTimeout(resolve, IMAGE_ENHANCEMENT_POLL_INTERVAL_MS));
    const { data: job } = await apiClient.get<EnhancementJobStatus>(`/ai/jobs/${jobId}/`, { timeout: 245_000 });
    if (job.status === "failed") {
      throw new Error(job.error_message || "The image could not be enhanced. Try again.");
    }
    if (job.status !== "succeeded") continue;

    const images = await getProductImages(productId);
    const image = images.find((record) => record.id === imageId);
    if (!image?.enhanced_image_url) throw new Error("The enhanced image could not be loaded. Refresh the product and try again.");
    return {
      success: true as const,
      original_image_url: image.original_image_url,
      enhanced_image_url: image.enhanced_image_url,
      processing_time: Number(job.result_payload.processing_time || 0),
      image,
    };
  }
  throw new Error("Image enhancement is taking longer than expected. Reopen the product image panel to check its status.");
}

export async function enhanceProductImage(
  productId: number,
  imageId: number,
  options: { operation: ImageEnhancementOperation; desiredIncrease: 2 | 4 },
) {
  const { data } = await apiClient.post<EnhancementResponse>(
    "/ai/enhance/",
    { image_id: imageId, operation: options.operation, desired_increase: options.desiredIncrease },
    { timeout: 75_000, headers: aiRequestHeaders() },
  );
  if (!data.success || data.status === "failed") {
    throw new Error("The image could not be refined. Keep the original and try again.");
  }
  if (data.status === "succeeded" && data.image) return data.image;
  return (await waitForProductImageEnhancement(data.job_id, productId, imageId)).image;
}

export async function uploadProductImage(productId: number, file: File) {
  const form = new FormData();
  form.append("image", file);
  const { data } = await apiClient.post<ProductImageRecord>(`/products/${productId}/images/`, form, {
    timeout: 60_000,
  });
  return data;
}

export async function selectProductImageVariant(imageId: number, variant: ImageVariant) {
  const { data } = await apiClient.patch<ProductImageRecord>(`/products/images/${imageId}/selection/`, { variant });
  return data;
}

export async function downloadEnhancedProductImage(imageId: number) {
  const { data } = await apiClient.get<Blob>(`/products/images/${imageId}/enhanced/download/`, {
    responseType: "blob",
    timeout: 60_000,
  });
  return data;
}
