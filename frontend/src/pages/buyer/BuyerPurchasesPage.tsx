import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { AccountMenu } from "../../components/AccountMenu";
import { BottomNavigation } from "../../components/BottomNavigation";
import { MaterialIcon } from "../../components/MaterialIcon";
import { getApiErrorMessage } from "../../context/AuthContext";
import { StitchScreen } from "../../layouts/StitchScreen";
import {
  checkoutCart, getBuyerCommerceDashboard, openRazorpayCheckout, payForAuctionWin,
  removeCartItem, retryBookingCheckout, retryOrderCheckout, updateCartItem,
  type BuyerCommerceDashboard, type CheckoutResult,
} from "../../services/commerceService";

const money = (value: string | number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(Number(value));
const prettyStatus = (value: string) => value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function BuyerPurchasesPage() {
  const [dashboard, setDashboard] = useState<BuyerCommerceDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setDashboard(await getBuyerCommerceDashboard());
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const continuePayment = async (result: CheckoutResult, description: string) => {
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const status = await openRazorpayCheckout(result.checkout, description);
      const paymentMessage = status === "captured"
        ? "Payment verified. Your purchase is confirmed."
        : status === "pending"
          ? "Payment is pending confirmation. We will update your order when Razorpay confirms it."
          : status === "failed"
            ? "Razorpay reported that payment failed. You can retry checkout."
            : status === "cancelled"
              ? "Checkout cancelled. Razorpay confirmed that no payment was completed. You can try again when ready."
              : "Checkout closed while payment status is still pending. Check your purchases before trying again.";
      const testModeNote = result.checkout.mode === "test" ? " Razorpay Test Mode: no real payment was taken." : "";
      setNotice(`${paymentMessage}${testModeNote}`);
      await load();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  };

  const action = async (request: () => Promise<{ data: CheckoutResult }>, description: string) => {
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const response = await request();
      await continuePayment(response.data, description);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  };

  const updateQuantity = async (itemId: number, quantity: number) => {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) return;
    setError("");
    try {
      await updateCartItem(itemId, quantity);
      await load();
    } catch (requestError) { setError(getApiErrorMessage(requestError)); }
  };

  const deleteItem = async (itemId: number) => {
    setError("");
    try {
      await removeCartItem(itemId);
      await load();
      setNotice("Item removed from your cart.");
    } catch (requestError) { setError(getApiErrorMessage(requestError)); }
  };

  return (
    <StitchScreen id="buyer-purchases" bodyClassName="min-h-screen bg-surface text-on-surface antialiased">
      <header className="fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between border-b border-outline-variant/40 bg-surface/90 px-margin-mobile backdrop-blur-xl">
        <Link to="/marketplace" className="flex items-center gap-2 font-semibold"><MaterialIcon>arrow_back</MaterialIcon>Marketplace</Link>
        <h1 className="absolute left-1/2 -translate-x-1/2 text-base font-bold">Your purchases</h1>
        <AccountMenu roleHint="customer" />
      </header>
      <main data-api-integrated className="mx-auto w-full max-w-7xl space-y-5 px-margin-mobile pb-28 pt-20 md:pl-[18rem] md:pr-8 md:pt-24">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-xs font-semibold uppercase tracking-wider text-primary">Buyer workspace</p><h2 className="mt-1 text-2xl font-bold">Cart, orders and bookings</h2><p className="mt-1 text-sm text-on-surface-variant">Payments are confirmed only after Razorpay verifies them.</p></div>
          <Link to="/marketplace" className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-outline-variant px-3 text-sm font-semibold hover:bg-surface-container"><MaterialIcon>storefront</MaterialIcon>Continue shopping</Link>
        </div>

        {error && <p role="alert" className="rounded-xl border border-error/25 bg-error-container px-4 py-3 text-sm text-on-error-container">{error}</p>}
        {notice && <p role="status" className="rounded-xl border border-tertiary/25 bg-tertiary/10 px-4 py-3 text-sm">{notice}</p>}
        {loading && <div role="status" className="flex min-h-36 items-center justify-center gap-3 text-sm text-on-surface-variant"><span className="h-5 w-5 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />Loading purchases…</div>}

        {!loading && dashboard && <>
          <section aria-labelledby="cart-heading" className="rounded-2xl border border-outline-variant/50 bg-surface-container-lowest p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 id="cart-heading" className="text-lg font-bold">My cart</h2><p className="text-sm text-on-surface-variant">{dashboard.cart.item_count} item{dashboard.cart.item_count === 1 ? "" : "s"}</p></div><p className="font-bold text-primary">Subtotal {money(dashboard.cart.subtotal)}</p></div>
            {dashboard.cart.items.length === 0 ? <p className="mt-4 rounded-xl bg-surface-container-low p-4 text-sm text-on-surface-variant">Your cart is empty. Browse the marketplace to find handmade products.</p> : <div className="mt-4 divide-y divide-outline-variant/50">
              {dashboard.cart.items.map((item) => <div key={item.id} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
                {item.image_url ? <img src={item.image_url} alt="" className="h-16 w-16 rounded-xl bg-surface-container object-cover" /> : <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-surface-container text-outline"><MaterialIcon>image</MaterialIcon></div>}
                <div className="min-w-0 flex-1"><Link to={`/marketplace/products/${item.product_id}`} className="font-semibold hover:text-primary">{item.title}</Link><p className="text-sm text-on-surface-variant">{money(item.price)} each · {money(item.line_total)}</p><p className="text-xs text-on-surface-variant">Available: {item.stock_quantity}</p></div>
                <label className="flex items-center gap-2 text-xs text-on-surface-variant">Quantity<input aria-label={`Quantity for ${item.title}`} type="number" min="1" max="99" defaultValue={item.quantity} onBlur={(event) => { const next = Number(event.currentTarget.value); if (next !== item.quantity) void updateQuantity(item.id, next); }} className="w-16 rounded-lg border border-outline-variant bg-surface px-2 py-2 text-sm text-on-surface" /></label>
                <button type="button" disabled={busy} onClick={() => void deleteItem(item.id)} className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-sm text-error hover:bg-error-container disabled:opacity-50"><MaterialIcon>delete</MaterialIcon>Remove</button>
              </div>)}
            </div>}
            {dashboard.cart.items.length > 0 && <button type="button" disabled={busy} onClick={() => void action(checkoutCart, "CraftBridge cart purchase")} className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 font-semibold text-on-primary shadow-sm hover:bg-primary-container disabled:cursor-wait disabled:opacity-60">{busy && <span className="h-4 w-4 animate-spin rounded-full border-2 border-on-primary/30 border-t-on-primary" />}Checkout with Razorpay</button>}
          </section>

          <section className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-outline-variant/50 bg-surface-container-lowest p-4 shadow-sm sm:p-5"><h2 className="text-lg font-bold">My orders</h2><div className="mt-3 space-y-3">
              {dashboard.orders.length === 0 && <p className="rounded-xl bg-surface-container-low p-4 text-sm text-on-surface-variant">Orders will appear here after you start checkout.</p>}
              {dashboard.orders.map((order) => <article key={order.id} className="rounded-xl bg-surface-container-low p-3"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold">Order #{order.id} · {money(order.total_amount)}</p><span className="rounded-full bg-surface px-2.5 py-1 text-xs font-medium">{prettyStatus(order.status)}</span></div><p className="mt-1 text-xs text-on-surface-variant">Payment: {prettyStatus(order.payment_status)}</p><ul className="mt-2 space-y-1 text-sm">{order.items.map((item) => <li key={item.id}>{item.quantity} × {item.product_title}</li>)}</ul>
                {!["payment_successful", "processing", "delivered", "cancelled"].includes(order.status) && <button type="button" disabled={busy} onClick={() => void action(() => retryOrderCheckout(order.id), `Order ${order.id}`)} className="mt-3 min-h-9 rounded-lg border border-outline-variant bg-surface px-3 text-sm font-semibold hover:border-primary disabled:opacity-50">Pay / retry checkout</button>}
              </article>)}
            </div></div>

            <div className="rounded-2xl border border-outline-variant/50 bg-surface-container-lowest p-4 shadow-sm sm:p-5"><h2 className="text-lg font-bold">My bookings</h2><div className="mt-3 space-y-3">
              {dashboard.bookings.length === 0 && <p className="rounded-xl bg-surface-container-low p-4 text-sm text-on-surface-variant">Booking offers you reserve will appear here.</p>}
              {dashboard.bookings.map((booking) => <article key={booking.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-container-low p-3"><div><p className="font-semibold">{booking.product_title}</p><p className="text-sm text-on-surface-variant">{booking.quantity} slot{booking.quantity === 1 ? "" : "s"} · {money(booking.amount)}</p><p className="mt-1 text-xs">{prettyStatus(booking.status)} · Payment {prettyStatus(booking.payment_status)}</p></div>{!["confirmed", "cancelled"].includes(booking.status) && <button type="button" disabled={busy} onClick={() => void action(() => retryBookingCheckout(booking.id), `Booking for ${booking.product_title}`)} className="min-h-9 rounded-lg border border-outline-variant bg-surface px-3 text-sm font-semibold hover:border-primary disabled:opacity-50">Pay / retry</button>}</article>)}
            </div></div>
          </section>

          <section className="grid gap-5 lg:grid-cols-2">
            <AuctionList title="My active bids" rows={dashboard.active_bids} busy={busy} onPay={(productId) => void action(() => payForAuctionWin(productId), "Auction purchase")} />
            <AuctionList title="My won auctions" rows={dashboard.won_auctions} busy={busy} onPay={(productId) => void action(() => payForAuctionWin(productId), "Auction winning bid")} />
          </section>
        </>}
      </main>
      <BottomNavigation variant="buyer" active="purchases" />
    </StitchScreen>
  );
}

function AuctionList({ title, rows, busy, onPay }: { title: string; rows: BuyerCommerceDashboard["active_bids"]; busy: boolean; onPay: (productId: number) => void }) {
  return <section className="rounded-2xl border border-outline-variant/50 bg-surface-container-lowest p-4 shadow-sm sm:p-5"><h2 className="text-lg font-bold">{title}</h2><div className="mt-3 space-y-3">
    {rows.length === 0 && <p className="rounded-xl bg-surface-container-low p-4 text-sm text-on-surface-variant">No auctions to show.</p>}
    {rows.map((row) => <article key={row.bid_id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-container-low p-3"><div><Link to={`/marketplace/products/${row.product_id}`} className="font-semibold hover:text-primary">{row.product_title}</Link><p className="text-sm text-on-surface-variant">Your bid {money(row.amount)} · {prettyStatus(row.auction_status)}</p>{row.auction_status === "closed" && !row.is_winner && <p className="text-xs text-on-surface-variant">Auction lost</p>}</div>{row.can_pay && <button type="button" disabled={busy} onClick={() => onPay(row.product_id)} className="min-h-9 rounded-lg bg-primary px-3 text-sm font-semibold text-on-primary disabled:opacity-50">Pay Now</button>}</article>)}
  </div></section>;
}
