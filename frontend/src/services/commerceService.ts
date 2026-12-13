import { apiClient } from "./apiClient";
import { createIdempotencyKey } from "./idempotency";

export type PurchaseMode = "normal" | "auction" | "booking";

export interface RazorpayCheckout {
  id: number;
  key_id: string;
  order_id: string;
  amount: number;
  currency: "INR";
  status: "pending" | "captured" | "failed" | "cancelled";
  mode: "test" | "live";
}

export interface CommerceOrderItem {
  id: number;
  product: number | null;
  product_title: string;
  quantity: number;
  unit_price: string;
  line_total: string;
}

export interface CommerceOrder {
  id: number;
  total_amount: string;
  currency: string;
  status: string;
  payment_status: string;
  items: CommerceOrderItem[];
  created_at: string;
}

export interface CartItem {
  id: number;
  product_id: number;
  title: string;
  price: string;
  quantity: number;
  line_total: string;
  stock_quantity: number;
  purchase_mode: PurchaseMode;
  image_url: string;
}

export interface BuyerCart {
  items: CartItem[];
  item_count: number;
  subtotal: string;
}

export interface BuyerCommerceDashboard {
  cart: { items: CartItem[]; item_count: number; subtotal: string };
  orders: CommerceOrder[];
  bookings: Array<{ id: number; product_title: string; quantity: number; amount: string; status: string; payment_status: string; created_at: string }>;
  active_bids: Array<{ bid_id: number; product_id: number; product_title: string; amount: string; auction_status: string; ends_at: string; is_winner: boolean; can_pay: boolean }>;
  won_auctions: Array<{ bid_id: number; product_id: number; product_title: string; amount: string; auction_status: string; ends_at: string; is_winner: boolean; can_pay: boolean }>;
}

export interface CheckoutResult {
  success: true;
  order?: CommerceOrder;
  booking?: BuyerCommerceDashboard["bookings"][number];
  checkout: RazorpayCheckout;
}

export interface RazorpayVerification {
  success: boolean;
  status: "captured" | "pending" | "failed" | "cancelled";
  checkout_id: number;
}

export interface AuctionBidSummary {
  status: "scheduled" | "active" | "closed" | "cancelled";
  starting_price: string;
  minimum_increment: string;
  current_bid: string;
  next_minimum_bid: string;
  starts_at: string;
  ends_at: string;
  bids: Array<{ id: number; buyer_name: string; amount: string; created_at: string }>;
}

export function getBuyerCommerceDashboard() {
  return apiClient.get<BuyerCommerceDashboard>("/commerce/buyer/dashboard/").then(({ data }) => data);
}

export function addCartItem(productId: number, quantity = 1) {
  return apiClient.post<BuyerCart & { success: boolean }>("/commerce/cart/items/", { product_id: productId, quantity });
}

export function getBuyerCart() {
  return apiClient.get<BuyerCart>("/commerce/cart/").then(({ data }) => data);
}

export function updateCartItem(itemId: number, quantity: number) {
  return apiClient.patch(`/commerce/cart/items/${itemId}/`, { quantity });
}

export function removeCartItem(itemId: number) {
  return apiClient.delete(`/commerce/cart/items/${itemId}/`);
}

export function buyNow(productId: number, quantity = 1) {
  return apiClient.post<CheckoutResult>("/commerce/checkout/buy-now/", { product_id: productId, quantity }, {
    headers: { "Idempotency-Key": createIdempotencyKey() },
  });
}

export function checkoutCart() {
  return apiClient.post<CheckoutResult>("/commerce/checkout/cart/", {}, {
    headers: { "Idempotency-Key": createIdempotencyKey() },
  });
}

export function retryOrderCheckout(orderId: number) {
  return apiClient.post<CheckoutResult>(`/commerce/orders/${orderId}/checkout/`);
}

export function createBooking(productId: number, quantity = 1) {
  return apiClient.post<CheckoutResult>("/commerce/bookings/", { product_id: productId, quantity });
}

export function retryBookingCheckout(bookingId: number) {
  return apiClient.post<CheckoutResult>(`/commerce/bookings/${bookingId}/checkout/`);
}

export function createBid(productId: number, amount: string) {
  return apiClient.post(`/commerce/auctions/${productId}/bid/`, { amount });
}

export function getAuctionBids(productId: number) {
  return apiClient.get<AuctionBidSummary>(`/commerce/auctions/${productId}/bids/`).then(({ data }) => data);
}

export function payForAuctionWin(productId: number) {
  return apiClient.post<CheckoutResult>(`/commerce/auctions/${productId}/pay/`, {}, {
    headers: { "Idempotency-Key": createIdempotencyKey() },
  });
}

export function verifyRazorpayPayment(checkoutId: number, details: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) {
  return apiClient.post<RazorpayVerification>("/commerce/payments/verify/", {
    checkout_id: checkoutId,
    ...details,
  }, { timeout: 20_000 }).then(({ data }) => data);
}

export function cancelRazorpayCheckout(checkoutId: number) {
  return apiClient.post<RazorpayVerification>("/commerce/payments/cancel/", { checkout_id: checkoutId }, { timeout: 20_000 });
}

export function configureAuction(productId: number, payload: { starting_price: string; minimum_increment: string; ends_at: string }) {
  return apiClient.put(`/commerce/products/${productId}/auction/`, payload);
}

export function configureBookingOffer(productId: number, payload: { booking_price: string; capacity: number | null; terms: string; active: boolean }) {
  return apiClient.put(`/commerce/products/${productId}/booking-offer/`, payload);
}

export interface RazorpayPaymentHandlerResult {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  theme: { color: string };
  handler: (response: RazorpayPaymentHandlerResult) => void;
  modal: { ondismiss: () => void };
}

interface RazorpayInstance {
  open: () => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

function loadRazorpayScript(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-razorpay-checkout="true"]');
    const script = existing ?? document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.dataset.razorpayCheckout = "true";
    script.onload = () => window.Razorpay ? resolve() : reject(new Error("Razorpay Checkout did not initialize."));
    script.onerror = () => reject(new Error("Could not load Razorpay Checkout. Check your connection and try again."));
    if (!existing) document.body.appendChild(script);
  });
}

export async function openRazorpayCheckout(checkout: RazorpayCheckout, description: string): Promise<"captured" | "pending" | "cancelled" | "failed"> {
  await loadRazorpayScript();
  if (!window.Razorpay) throw new Error("Razorpay Checkout is unavailable in this browser.");
  return new Promise((resolve, reject) => {
    let finished = false;
    let verificationStarted = false;
    const instance = new window.Razorpay!({
      key: checkout.key_id,
      amount: checkout.amount,
      currency: checkout.currency,
      name: "CraftBridge AI",
      description: `${checkout.mode === "test" ? "TEST MODE: " : ""}${description}`.slice(0, 255),
      order_id: checkout.order_id,
      theme: { color: "#a33d16" },
      handler: (details) => {
        verificationStarted = true;
        void verifyRazorpayPayment(checkout.id, details)
          .then((result) => {
            finished = true;
            resolve(result.status);
          })
          .catch(reject);
      },
      modal: { ondismiss: () => {
        if (finished || verificationStarted) return;
        verificationStarted = true;
        void cancelRazorpayCheckout(checkout.id)
          .then(({ data }) => { finished = true; resolve(data.status); })
          .catch(() => { finished = true; resolve("pending"); });
      } },
    });
    instance.open();
  });
}
