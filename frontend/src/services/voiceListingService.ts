import { apiClient } from "./apiClient";
import { aiRequestHeaders } from "./idempotency";

const VOICE_AI_TIMEOUT_MS = 210_000;

export interface VoiceTranscriptionResult {
  success: boolean;
  original_transcription: string;
  english_transcription: string;
  detected_language: string | null;
  translated: boolean;
  provider: "groq" | "browser";
  translation_error?: string;
  error_code?: string;
  provider_error_code?: string;
}

export interface GeneratedProductDescription {
  success: true;
  title: string;
  description: string;
  category: string;
  tags: string[];
  keywords: string[];
}

export interface ProductCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
}

export interface ProductRecord {
  id: number;
  title: string;
  description: string;
  category: number | null;
  price: string;
  stock_quantity: number;
  purchase_mode: "normal" | "auction" | "booking";
  tags: string[];
  keywords: string[];
  is_published: boolean;
}

export interface ProductWritePayload {
  title: string;
  description: string;
  source_transcription: string;
  category: number;
  price: string;
  stock_quantity: number;
  purchase_mode: "normal" | "auction" | "booking";
  tags: string[];
  keywords: string[];
}

interface Paginated<T> {
  results: T[];
}

export async function transcribeVoiceProduct(audio: Blob, filename: string, onUploadProgress?: (percent: number) => void) {
  const form = new FormData();
  form.append("audio", audio, filename);
  try {
    const { data } = await apiClient.post<VoiceTranscriptionResult>("/ai/transcribe/", form, {
      timeout: VOICE_AI_TIMEOUT_MS,
      headers: aiRequestHeaders(),
      onUploadProgress: (event) => {
        if (event.total) onUploadProgress?.(Math.min(100, Math.round((event.loaded / event.total) * 100)));
      },
    });
    return data;
  } catch (error) {
    // The backend returns a structured 502 when transcription succeeded but
    // translation failed; preserve and show the source transcription anyway.
    if (typeof error === "object" && error !== null && "response" in error) {
      const response = (error as { response?: { data?: VoiceTranscriptionResult } }).response;
      if (response?.data?.error_code === "translation_failed") return response.data;
    }
    throw error;
  }
}

export async function generateProductDescription(
  transcription: string,
  additionalDetails: Record<string, string> = {},
) {
  const { data } = await apiClient.post<GeneratedProductDescription>("/ai/generate-description/", {
    transcription,
    additional_details: additionalDetails,
  }, { timeout: VOICE_AI_TIMEOUT_MS, headers: aiRequestHeaders() });
  return data;
}

export async function getProductCategories() {
  const { data } = await apiClient.get<ProductCategory[] | Paginated<ProductCategory>>("/marketplace/categories/", { timeout: 8_000 });
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.results)) return data.results;
  throw new Error("The category service returned an invalid response. Please retry.");
}

export async function createProduct(payload: ProductWritePayload) {
  const { data } = await apiClient.post<ProductRecord>("/products/", payload);
  return data;
}

export async function updateProduct(productId: number, payload: ProductWritePayload) {
  const { data } = await apiClient.patch<ProductRecord>(`/products/${productId}/`, payload);
  return data;
}

export async function publishProduct(productId: number) {
  const { data } = await apiClient.post<ProductRecord>(`/products/${productId}/publish/`);
  return data;
}
