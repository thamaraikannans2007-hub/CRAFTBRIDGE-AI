import { apiClient } from "./apiClient";

export interface ProductImageSummary {
  id: number;
  original_image_url: string;
  enhanced_image_url: string;
  listing_image_url: string;
  selected_variant: "original" | "enhanced";
}

export interface PublishableProduct {
  id: number;
  title: string;
  description: string;
  category: number | null;
  category_detail?: { id: number; name: string; slug: string } | null;
  price: string;
  stock_quantity: number;
  tags: string[];
  keywords: string[];
  is_published: boolean;
  published_at?: string | null;
  images: ProductImageSummary[];
}

export interface PublishedProduct extends PublishableProduct {
  success: true;
  product_id: number;
  status: "PUBLISHED";
  public_url: string;
}

export interface MarketplaceChannel {
  key: string;
  name: string;
  integration_mode: "native" | "manual_export";
  status: string;
  connection_status: string;
  publishing_available: boolean;
  manual_export_available: boolean;
  seller_portal_url: string;
  documentation_url: string;
  status_note: string;
  external_listing_id: string;
  external_product_url: string;
  last_synced_at: string | null;
  error_message: string;
}

export interface ManualExport {
  marketplace: string;
  marketplace_name: string;
  status: "manual_action_required";
  external_published: false;
  instructions: string;
  product: Record<string, unknown>;
  unstructured_fields: string[];
  seller_portal_url: string;
  documentation_url: string;
}

interface Paginated<T> {
  results: T[];
}

export async function getArtisanProducts() {
  const { data } = await apiClient.get<PublishableProduct[] | Paginated<PublishableProduct>>("/products/");
  return Array.isArray(data) ? data : data.results;
}

export async function publishProductToCraftBridge(productId: number) {
  const { data } = await apiClient.post<PublishedProduct>(`/products/${productId}/publish/`, {});
  return data;
}

export async function unpublishProductFromCraftBridge(productId: number) {
  const { data } = await apiClient.post<PublishableProduct>(`/products/${productId}/unpublish/`, {});
  return data;
}

export async function getMarketplaceChannels(productId: number) {
  const { data } = await apiClient.get<{ product_id: number; channels: MarketplaceChannel[] }>(
    "/integrations/marketplaces/",
    { params: { product_id: productId } },
  );
  return data.channels;
}

export async function prepareMarketplaceExport(marketplace: string, productId: number) {
  const { data } = await apiClient.post<{ success: true; export: ManualExport }>(
    `/integrations/marketplaces/${marketplace}/export/`,
    { product_id: productId },
  );
  return data.export;
}
