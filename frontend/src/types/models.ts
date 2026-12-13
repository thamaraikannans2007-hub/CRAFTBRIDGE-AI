export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  imageUrl: string;
  artisanName: string;
  inventory?: number;
}

export interface Artisan {
  id: string;
  name: string;
  location: string;
  craft: string;
  portraitUrl: string;
}

export interface BuyerRequest {
  product: string;
  quantity: number;
  budgetPerUnit: string;
  deliveryLocation: string;
  timelineDays: number;
  notes: string;
}

export interface ScreenRoute {
  path: string;
  label: string;
  sourceScreen: number;
}

export type AccountRole = "artisan" | "customer";

export interface AccountUser {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: AccountRole;
  is_demo_account: boolean;
  date_joined: string;
}

export type ReviewerDemoRole = "buyer" | "auction_buyer";

export interface ReviewerDemoAccount {
  demo_role: ReviewerDemoRole;
  email: string;
  name: string;
  description: string;
}

export interface ReviewerDemoAvailability {
  enabled: boolean;
  starts_at: string | null;
  expires_at: string | null;
  accounts: ReviewerDemoAccount[];
}

export interface ArtisanProfile {
  id: number;
  user_id: number;
  display_name: string;
  craft: string;
  biography: string;
  location: string;
  city: string;
  state: string;
  phone: string;
  years_of_experience: number;
  profile_image_url: string;
  created_at: string;
  updated_at: string;
}

export interface LoginResponse {
  access: string;
  refresh: string;
  user: AccountUser;
}
