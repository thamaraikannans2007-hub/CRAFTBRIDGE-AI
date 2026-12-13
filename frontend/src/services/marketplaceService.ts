import { apiClient } from "./apiClient";
import type { PurchaseMode } from "./commerceService";

export interface PublicMarketplaceImage {
  id: number;
  listing_image_url: string;
  original_image_url: string;
  enhanced_image_url: string;
  selected_variant: "original" | "enhanced";
}

export interface PublicMarketplaceProduct {
  id: number;
  title: string;
  description: string;
  category: number | null;
  category_detail: { id: number; name: string; slug: string } | null;
  price: string;
  stock_quantity: number;
  purchase_mode: PurchaseMode;
  tags: string[];
  keywords: string[];
  is_published: boolean;
  images: PublicMarketplaceImage[];
  artisan: { id: number; user_id: number; name: string; craft: string; location: string; city: string; state: string; profile_image_url: string };
  auction_details: null | {
    status: "scheduled" | "active" | "closed" | "cancelled";
    starting_price: string;
    minimum_increment: string;
    current_bid: string | null;
    next_minimum_bid: string;
    starts_at: string;
    ends_at: string;
    bid_count: number;
    is_current_user_winner?: boolean;
  };
  booking_details: null | {
    booking_price: string;
    capacity: number | null;
    available_quantity: number | null;
    terms: string;
  };
}

export interface PublicMarketplaceCategory {
  id: number;
  name: string;
  slug: string;
}

interface Paginated<T> {
  results: T[];
}

export async function getPublishedProducts(params: { search?: string; category?: string } = {}) {
  const { data } = await apiClient.get<PublicMarketplaceProduct[] | Paginated<PublicMarketplaceProduct>>(
    "/marketplace/products/",
    { params },
  );
  return Array.isArray(data) ? data : data.results;
}

export async function getPublishedProduct(productId: number) {
  const { data } = await apiClient.get<PublicMarketplaceProduct>(`/marketplace/products/${productId}/`);
  return data;
}

export async function getPublicMarketplaceCategories() {
  const { data } = await apiClient.get<PublicMarketplaceCategory[] | Paginated<PublicMarketplaceCategory>>(
    "/marketplace/categories/",
  );
  return Array.isArray(data) ? data : data.results;
}
