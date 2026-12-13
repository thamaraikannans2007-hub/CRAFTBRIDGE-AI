import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { AccountMenu } from "../../components/AccountMenu";
import { BottomNavigation } from "../../components/BottomNavigation";
import { ImageWithFallback } from "../../components/ImageWithFallback";
import { MaterialIcon } from "../../components/MaterialIcon";
import { getApiErrorMessage, useAuth } from "../../context/AuthContext";
import { StitchScreen } from "../../layouts/StitchScreen";
import craftbridgeLogo from "../../assets/craftbridge-logo.jpeg";
import { getPublishedProduct, type PublicMarketplaceProduct } from "../../services/marketplaceService";
import {
  addCartItem, buyNow, createBid, createBooking, getAuctionBids, getBuyerCart,
  openRazorpayCheckout, payForAuctionWin, type AuctionBidSummary, type CheckoutResult,
} from "../../services/commerceService";

function currency(value: string) {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(amount)
    : "Price unavailable";
}

export default function PublicProductPage() {
  const { productId } = useParams();
  const { user } = useAuth();
  const [product, setProduct] = useState<PublicMarketplaceProduct | null>(null);
  const [auction, setAuction] = useState<AuctionBidSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionNotice, setActionNotice] = useState("");
  const [actionBusy, setActionBusy] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [bidAmount, setBidAmount] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [clock, setClock] = useState(Date.now());

  useEffect(() => {
    let active = true;
    const id = Number(productId);
    setProduct(null);
    setError("");
    if (!Number.isSafeInteger(id) || id < 1) {
      setError("This product link is not valid.");
      setLoading(false);
      return () => { active = false; };
    }
    setLoading(true);
    getPublishedProduct(id)
      .then((item) => { if (active) setProduct(item); })
      .catch((requestError: unknown) => { if (active) setError(getApiErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [productId]);

  useEffect(() => {
    if (product?.purchase_mode !== "auction") {
      setAuction(null);
      return;
    }
    let active = true;
    const refreshAuction = () => getAuctionBids(product.id)
      .then((data) => { if (active) { setAuction(data); setBidAmount((current) => current || String(data.next_minimum_bid)); } })
      .catch((requestError: unknown) => { if (active) setActionError(getApiErrorMessage(requestError)); });
    void refreshAuction();
    const interval = window.setInterval(() => { void refreshAuction(); }, 20_000);
    return () => { active = false; window.clearInterval(interval); };
  }, [product?.id, product?.purchase_mode]);

  useEffect(() => {
    if (user?.role !== "customer") return;
    let active = true;
    getBuyerCart().then((cart) => { if (active) setCartCount(cart.item_count); }).catch(() => undefined);
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    const interval = window.setInterval(() => setClock(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  const requireBuyer = () => {
    if (user?.role === "customer") return true;
    setActionNotice("");
    setActionError(user ? "Switch to a buyer account to purchase from the marketplace." : "Sign in as a buyer to continue with this purchase.");
    return false;
  };

  const beginPayment = async (request: () => Promise<{ data: CheckoutResult }>, description: string) => {
    if (!requireBuyer()) return;
    setActionError("");
    setActionNotice("");
    setActionBusy(true);
    try {
      const { data } = await request();
      const paymentStatus = await openRazorpayCheckout(data.checkout, description);
      const paymentMessage = paymentStatus === "captured"
        ? "Payment verified. Your purchase is confirmed."
        : paymentStatus === "pending"
          ? "Payment is pending confirmation. Check your purchases for the latest status."
          : paymentStatus === "failed"
            ? "Payment failed. You can retry from your purchases dashboard."
            : paymentStatus === "cancelled"
              ? "Checkout cancelled. Razorpay confirmed that no payment was completed. You can try again when ready."
              : "Checkout closed while payment status is still pending. Check your purchases before trying again.";
      const testModeNote = data.checkout.mode === "test" ? " Razorpay Test Mode: no real payment was taken." : "";
      setActionNotice(`${paymentMessage}${testModeNote}`);
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError));
    } finally {
      setActionBusy(false);
    }
  };

  const addToCart = async () => {
    if (!requireBuyer() || !product) return;
    setActionError("");
    setActionNotice("");
    setActionBusy(true);
    try {
      const { data } = await addCartItem(product.id, quantity);
      setCartCount(data.item_count);
      setActionNotice(`${product.title} added to your cart.`);
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError));
    } finally {
      setActionBusy(false);
    }
  };

  const placeBid = async () => {
    if (!requireBuyer() || !product) return;
    setActionError("");
    setActionNotice("");
    setActionBusy(true);
    try {
      const { data } = await createBid(product.id, bidAmount);
      setActionNotice("Your bid was accepted.");
      setBidAmount(String(data.minimum_next_bid));
      setAuction(await getAuctionBids(product.id));
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError));
    } finally {
      setActionBusy(false);
    }
  };

  const image = product?.images.find((item) => item.listing_image_url)?.listing_image_url ?? "";

  return (
    <StitchScreen id="marketplace-product-public" bodyClassName="flex min-h-screen flex-col bg-surface text-on-surface antialiased">
      <header data-api-integrated className="fixed inset-x-0 top-0 z-50 bg-surface/85 pt-safe shadow-[0_1px_8px_rgba(44,24,16,0.04)] backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between gap-3 px-margin-mobile">
          <Link to="/marketplace" className="flex min-w-0 items-center gap-space-sm">
            <ImageWithFallback alt="Craftora logo" className="h-8 w-auto shrink-0 object-contain" src={craftbridgeLogo} />
            <span className="font-headline-sm text-on-surface">Marketplace</span>
          </Link>
          <div className="flex items-center gap-3">{user?.role === "customer" && <Link to="/buyer/purchases" aria-label={`Cart, ${cartCount} items`} className="inline-flex h-10 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-primary hover:bg-primary/5"><MaterialIcon>shopping_bag</MaterialIcon>{cartCount}</Link>}<AccountMenu roleHint="customer" /></div>
        </div>
      </header>
      <main className="flex-1 px-margin-mobile pb-28 pt-20">
        <div className="mx-auto w-full max-w-5xl">
          <Link to="/marketplace" className="inline-flex items-center gap-1 py-2 text-sm font-semibold text-primary hover:text-primary-container"><MaterialIcon className="text-[18px]">arrow_back</MaterialIcon>Back to marketplace</Link>
          {loading && <div role="status" className="flex min-h-64 items-center justify-center gap-3 text-sm text-on-surface-variant"><span className="h-5 w-5 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />Loading product...</div>}
          {!loading && error && <div role="alert" className="mt-4 rounded-xl border border-error/20 bg-error-container p-4 text-sm text-on-error-container">{error}<p className="mt-1">This listing may have been unpublished or removed.</p></div>}
          {!loading && product && <article className="mt-3 grid overflow-hidden rounded-2xl bg-surface-container-lowest shadow-sm md:grid-cols-2">
            <div className="min-h-64 bg-surface-container md:min-h-[460px]">
              {image ? <ImageWithFallback alt={product.title} className="h-full min-h-64 w-full object-cover md:min-h-[460px]" src={image} /> : <div className="flex h-full min-h-64 items-center justify-center text-outline"><MaterialIcon className="text-[48px]">image</MaterialIcon></div>}
            </div>
            <div className="flex flex-col gap-4 p-5 sm:p-7">
              <div>
                {product.category_detail?.name && <p className="text-xs font-semibold uppercase tracking-wide text-tertiary">{product.category_detail.name}</p>}
                <h1 className="mt-1 font-headline-lg-mobile leading-tight text-on-surface">{product.title}</h1>
                <p className="mt-2 text-sm text-on-surface-variant">Made by {product.artisan?.name || "a CraftBridge artisan"}{product.artisan?.location ? ` · ${product.artisan.location}` : ""}</p>
              </div>
              <p className="text-2xl font-bold text-primary">{currency(product.purchase_mode === "auction" ? product.auction_details?.starting_price ?? product.price : product.purchase_mode === "booking" ? product.booking_details?.booking_price ?? product.price : product.price)}{product.purchase_mode === "auction" ? " starting bid" : product.purchase_mode === "booking" ? " booking price" : ""}</p>
              <div className="rounded-xl bg-surface-container-low p-4">
                <h2 className="text-sm font-semibold text-on-surface">About this product</h2>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-on-surface-variant">{product.description}</p>
              </div>
              <p className="flex items-center gap-2 text-sm text-on-surface-variant"><MaterialIcon className="text-[18px]">inventory_2</MaterialIcon>{product.stock_quantity > 0 ? `${product.stock_quantity} available` : "Currently out of stock"}</p>
              {product.tags.length > 0 && <div className="flex flex-wrap gap-2">{product.tags.map((tag) => <span key={tag} className="rounded-full bg-surface-container px-3 py-1 text-xs text-on-surface-variant">{tag}</span>)}</div>}
              <PurchasePanel
                product={product}
                auction={auction}
                quantity={quantity}
                setQuantity={setQuantity}
                bidAmount={bidAmount}
                setBidAmount={setBidAmount}
                busy={actionBusy}
                now={clock}
                error={actionError}
                notice={actionNotice}
                onAddToCart={() => void addToCart()}
                onBuyNow={() => void beginPayment(() => buyNow(product.id, quantity), product.title)}
                onBook={() => void beginPayment(() => createBooking(product.id, quantity), `Booking: ${product.title}`)}
                onBid={() => void placeBid()}
                onPayAuction={() => void beginPayment(() => payForAuctionWin(product.id), `Auction: ${product.title}`)}
                canUseBuyerActions={user?.role === "customer"}
              />
            </div>
          </article>}
        </div>
      </main>
      <BottomNavigation variant="buyer" active="discover" />
    </StitchScreen>
  );
}

function PurchasePanel({
  product, auction, quantity, setQuantity, bidAmount, setBidAmount, busy, now, error, notice,
  onAddToCart, onBuyNow, onBook, onBid, onPayAuction, canUseBuyerActions,
}: {
  product: PublicMarketplaceProduct;
  auction: AuctionBidSummary | null;
  quantity: number;
  setQuantity: (value: number) => void;
  bidAmount: string;
  setBidAmount: (value: string) => void;
  busy: boolean;
  now: number;
  error: string;
  notice: string;
  onAddToCart: () => void;
  onBuyNow: () => void;
  onBook: () => void;
  onBid: () => void;
  onPayAuction: () => void;
  canUseBuyerActions: boolean;
}) {
  const activeStatus = auction?.status ?? product.auction_details?.status;
  const endsAt = auction?.ends_at ?? product.auction_details?.ends_at;
  const remaining = endsAt ? Math.max(0, Date.parse(endsAt) - now) : 0;
  const duration = [Math.floor(remaining / 86_400_000), Math.floor((remaining / 3_600_000) % 24), Math.floor((remaining / 60_000) % 60), Math.floor((remaining / 1000) % 60)];
  const remainingLabel = `${duration[0]}d ${duration[1]}h ${duration[2]}m ${duration[3]}s`;
  const busyButton = "min-h-11 inline-flex items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold disabled:cursor-wait disabled:opacity-60";
  const signInMessage = !canUseBuyerActions && <p className="text-sm text-on-surface-variant"><Link to="/" className="font-semibold text-primary underline">Sign in as a buyer</Link> to purchase or bid.</p>;

  return <section aria-label="Purchase options" className="space-y-3 rounded-xl border border-outline-variant/60 bg-surface p-4">
    <div className="flex items-center justify-between gap-3"><h2 className="font-semibold">{product.purchase_mode === "auction" ? "Auction" : product.purchase_mode === "booking" ? "Booking offer" : "Purchase options"}</h2><span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold capitalize text-primary">{product.purchase_mode}</span></div>
    {product.purchase_mode === "normal" && <>
      <label className="flex items-center gap-2 text-sm text-on-surface-variant">Quantity<input type="number" min="1" max={Math.max(product.stock_quantity, 1)} value={quantity} onChange={(event) => setQuantity(Math.min(Math.max(Number(event.target.value) || 1, 1), Math.max(product.stock_quantity, 1)))} className="w-20 rounded-lg border border-outline-variant px-2 py-2 text-on-surface" /></label>
      <div className="grid gap-2 sm:grid-cols-2"><button type="button" disabled={busy || product.stock_quantity < 1} onClick={onBuyNow} className={`${busyButton} bg-primary text-on-primary hover:bg-primary-container`}>Buy Now</button><button type="button" disabled={busy || product.stock_quantity < 1} onClick={onAddToCart} className={`${busyButton} border border-primary text-primary hover:bg-primary/5`}>Add to Cart</button></div>
    </>}

    {product.purchase_mode === "booking" && <>
      <p className="text-sm text-on-surface-variant">{product.booking_details?.available_quantity === null || product.booking_details?.available_quantity === undefined ? "Booking available" : `${product.booking_details.available_quantity} booking slots available`}</p>
      {product.booking_details?.terms && <div className="rounded-lg bg-surface-container-low p-3"><h3 className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">Booking terms</h3><p className="mt-1 whitespace-pre-wrap text-sm">{product.booking_details.terms}</p></div>}
      <label className="flex items-center gap-2 text-sm text-on-surface-variant">Quantity<input type="number" min="1" max={product.booking_details?.available_quantity ?? 99} value={quantity} onChange={(event) => setQuantity(Math.min(Math.max(Number(event.target.value) || 1, 1), product.booking_details?.available_quantity ?? 99))} className="w-20 rounded-lg border border-outline-variant px-2 py-2 text-on-surface" /></label>
      <button type="button" disabled={busy || product.booking_details?.available_quantity === 0} onClick={onBook} className={`${busyButton} w-full bg-primary text-on-primary hover:bg-primary-container`}><MaterialIcon>event_available</MaterialIcon>Book Now</button>
    </>}

    {product.purchase_mode === "auction" && <>
      {auction || product.auction_details ? <>
        <div className="grid grid-cols-2 gap-2 text-sm"><div className="rounded-lg bg-surface-container-low p-3"><span className="block text-xs text-on-surface-variant">Starting bid</span><strong>{currency(auction?.starting_price ?? product.auction_details?.starting_price ?? product.price)}</strong></div><div className="rounded-lg bg-surface-container-low p-3"><span className="block text-xs text-on-surface-variant">Current highest bid</span><strong>{currency(auction?.current_bid ?? product.auction_details?.current_bid ?? product.auction_details?.starting_price ?? product.price)}</strong></div></div>
        <p className="text-sm text-on-surface-variant">Closes {new Date(endsAt ?? "").toLocaleString()} {activeStatus === "active" && <strong className="ml-1 text-primary">· {remainingLabel} left</strong>}</p>
        {activeStatus === "active" && <><label className="block space-y-1 text-sm"><span>Bid amount (INR)</span><input type="number" min={auction?.next_minimum_bid ?? product.auction_details?.next_minimum_bid ?? product.auction_details?.starting_price} step="0.01" value={bidAmount} onChange={(event) => setBidAmount(event.target.value)} className="w-full rounded-lg border border-outline-variant px-3 py-2.5" /></label><button type="button" disabled={busy || remaining === 0} onClick={onBid} className={`${busyButton} w-full bg-primary text-on-primary hover:bg-primary-container`}><MaterialIcon>gavel</MaterialIcon>Bid Now</button></>}
        {activeStatus === "scheduled" && <p className="rounded-lg bg-surface-container-low p-3 text-sm">Auction has not started. New bids are not open yet.</p>}
        {activeStatus === "closed" && (product.auction_details?.is_current_user_winner
          ? <button type="button" disabled={busy} onClick={onPayAuction} className={`${busyButton} w-full bg-primary text-on-primary hover:bg-primary-container`}>Pay Now</button>
          : <p className="rounded-lg bg-surface-container-low p-3 text-sm">Auction closed. Only the verified winning buyer can pay.</p>)}
        {auction?.bids.length ? <details className="rounded-lg bg-surface-container-low p-3"><summary className="cursor-pointer text-sm font-semibold">Bid history ({auction.bids.length})</summary><ul className="mt-2 max-h-40 space-y-1 overflow-y-auto text-xs">{auction.bids.map((bid) => <li key={bid.id} className="flex justify-between gap-2"><span>{bid.buyer_name}</span><span>{currency(bid.amount)} · {new Date(bid.created_at).toLocaleString()}</span></li>)}</ul></details> : <p className="text-xs text-on-surface-variant">No bids yet.</p>}
      </> : <p role="status" className="text-sm text-on-surface-variant">Auction details are loading or have not been configured.</p>}
    </>}

    {error && <p role="alert" className="rounded-lg border border-error/20 bg-error-container p-3 text-sm text-on-error-container">{error}</p>}
    {notice && <p role="status" className="rounded-lg border border-tertiary/20 bg-tertiary/10 p-3 text-sm">{notice} {notice.includes("added to your cart") && <Link to="/buyer/purchases" className="ml-1 font-semibold text-primary underline">View cart</Link>}</p>}
    {signInMessage}
    {busy && <p role="status" className="flex items-center gap-2 text-sm text-on-surface-variant"><span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />Connecting to secure checkout…</p>}
  </section>;
}
