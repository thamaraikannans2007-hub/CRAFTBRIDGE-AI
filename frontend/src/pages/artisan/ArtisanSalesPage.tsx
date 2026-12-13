import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { AccountMenu } from "../../components/AccountMenu";
import { BottomNavigation } from "../../components/BottomNavigation";
import { MaterialIcon } from "../../components/MaterialIcon";
import { getApiErrorMessage } from "../../context/AuthContext";
import { DesktopSidebar } from "../../layouts/DesktopSidebar";
import { StitchScreen } from "../../layouts/StitchScreen";
import { apiClient } from "../../services/apiClient";

interface ArtisanSaleLine {
  id: number;
  order_id: number;
  product_title: string;
  quantity: number;
  unit_price: string;
  line_total: string;
  status: string;
  buyer_name: string;
  created_at: string;
}

interface ArtisanBooking {
  id: number;
  product_title: string;
  buyer_name: string;
  quantity: number;
  amount: string;
  status: string;
  created_at: string;
}

interface ArtisanAuction {
  product_id: number;
  product_title: string;
  status: string;
  starting_price: string;
  highest_bid: string | null;
  winner_name: string | null;
  ends_at: string;
  bid_count: number;
}

const money = (value: string | number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(Number(value));
const prettyStatus = (value: string) => value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function ArtisanSalesPage() {
  const [orders, setOrders] = useState<ArtisanSaleLine[]>([]);
  const [bookings, setBookings] = useState<ArtisanBooking[]>([]);
  const [auctions, setAuctions] = useState<ArtisanAuction[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [ordersResponse, bookingsResponse, auctionsResponse] = await Promise.all([
        apiClient.get<ArtisanSaleLine[]>("/commerce/artisan/orders/"),
        apiClient.get<ArtisanBooking[]>("/commerce/artisan/bookings/"),
        apiClient.get<ArtisanAuction[]>("/commerce/artisan/auctions/"),
      ]);
      setOrders(ordersResponse.data);
      setBookings(bookingsResponse.data);
      setAuctions(auctionsResponse.data);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const advanceOrderItem = async (itemId: number, nextStatus: "processing" | "delivered") => {
    setBusyId(itemId);
    setError("");
    setNotice("");
    try {
      await apiClient.patch(`/commerce/artisan/order-items/${itemId}/status/`, { status: nextStatus });
      setNotice(`Order item #${itemId} marked ${prettyStatus(nextStatus).toLowerCase()}.`);
      await load();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <StitchScreen id="artisan-sales" bodyClassName="min-h-screen bg-surface text-on-surface antialiased">
      <DesktopSidebar variant="artisan" />
      <header className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between border-b border-outline-variant/40 bg-surface/90 px-margin-mobile backdrop-blur-xl md:pl-72">
        <div><p className="text-xs font-semibold uppercase tracking-wider text-primary">Artisan workspace</p><h1 className="text-base font-bold">Sales & bookings</h1></div>
        <AccountMenu roleHint="artisan" />
      </header>
      <main data-api-integrated className="mx-auto w-full max-w-7xl space-y-5 px-margin-mobile pb-28 pt-20 md:ml-64 md:px-8 md:pt-24">
        <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-2xl font-bold">Purchases and auction activity</h2><p className="mt-1 text-sm text-on-surface-variant">Orders appear here only after Razorpay payment verification.</p></div><Link to="/artisan/products/new" className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-on-primary"><MaterialIcon>add</MaterialIcon>Create product</Link></div>
        {error && <p role="alert" className="rounded-xl border border-error/25 bg-error-container px-4 py-3 text-sm text-on-error-container">{error}</p>}
        {notice && <p role="status" className="rounded-xl border border-tertiary/25 bg-tertiary/10 px-4 py-3 text-sm">{notice}</p>}
        {loading && <div role="status" className="flex min-h-36 items-center justify-center gap-3 text-sm text-on-surface-variant"><span className="h-5 w-5 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />Loading sales…</div>}

        {!loading && <section className="grid gap-5 xl:grid-cols-2">
          <section className="rounded-2xl border border-outline-variant/50 bg-surface-container-lowest p-4 shadow-sm sm:p-5"><h3 className="text-lg font-bold">Received orders</h3><div className="mt-3 space-y-3">
            {orders.length === 0 && <p className="rounded-xl bg-surface-container-low p-4 text-sm text-on-surface-variant">No paid orders yet.</p>}
            {orders.map((line) => <article key={line.id} className="rounded-xl bg-surface-container-low p-3"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="font-semibold">{line.product_title}</p><p className="text-sm text-on-surface-variant">Order #{line.order_id} · {line.quantity} × {money(line.unit_price)} · {money(line.line_total)}</p><p className="text-xs text-on-surface-variant">Buyer: {line.buyer_name}</p></div><span className="rounded-full bg-surface px-2.5 py-1 text-xs">{prettyStatus(line.status)}</span></div>
              <div className="mt-3 flex gap-2">{line.status === "payment_successful" && <button type="button" disabled={busyId === line.id} onClick={() => void advanceOrderItem(line.id, "processing")} className="min-h-9 rounded-lg bg-primary px-3 text-sm font-semibold text-on-primary disabled:opacity-50">Mark processing</button>}{line.status === "processing" && <button type="button" disabled={busyId === line.id} onClick={() => void advanceOrderItem(line.id, "delivered")} className="min-h-9 rounded-lg bg-primary px-3 text-sm font-semibold text-on-primary disabled:opacity-50">Mark delivered</button>}</div>
            </article>)}
          </div></section>

          <section className="rounded-2xl border border-outline-variant/50 bg-surface-container-lowest p-4 shadow-sm sm:p-5"><h3 className="text-lg font-bold">Booking requests</h3><div className="mt-3 space-y-3">
            {bookings.length === 0 && <p className="rounded-xl bg-surface-container-low p-4 text-sm text-on-surface-variant">No booking requests yet.</p>}
            {bookings.map((booking) => <article key={booking.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-container-low p-3"><div><p className="font-semibold">{booking.product_title}</p><p className="text-sm text-on-surface-variant">{booking.quantity} slot{booking.quantity === 1 ? "" : "s"} · {money(booking.amount)}</p><p className="text-xs text-on-surface-variant">Buyer: {booking.buyer_name} · {prettyStatus(booking.status)}</p></div><MaterialIcon className="text-primary">event_available</MaterialIcon></article>)}
          </div></section>

          <section className="rounded-2xl border border-outline-variant/50 bg-surface-container-lowest p-4 shadow-sm sm:p-5 xl:col-span-2"><h3 className="text-lg font-bold">Auction bids and winners</h3><div className="mt-3 grid gap-3 md:grid-cols-2">
            {auctions.length === 0 && <p className="rounded-xl bg-surface-container-low p-4 text-sm text-on-surface-variant">Auction activity will appear here.</p>}
            {auctions.map((auction) => <article key={auction.product_id} className="rounded-xl bg-surface-container-low p-3"><div className="flex items-start justify-between gap-3"><div><Link to={`/marketplace/products/${auction.product_id}`} className="font-semibold hover:text-primary">{auction.product_title}</Link><p className="mt-1 text-sm text-on-surface-variant">{auction.bid_count} bid{auction.bid_count === 1 ? "" : "s"} · {prettyStatus(auction.status)}</p><p className="text-xs text-on-surface-variant">Starting {money(auction.starting_price)} · Highest {auction.highest_bid ? money(auction.highest_bid) : "No bids"}</p>{auction.winner_name && <p className="mt-1 text-sm font-medium">Winner: {auction.winner_name}</p>}</div><MaterialIcon className="text-primary">gavel</MaterialIcon></div><p className="mt-2 text-xs text-on-surface-variant">Closes {new Date(auction.ends_at).toLocaleString()}</p></article>)}
          </div></section>
        </section>}
      </main>
      <BottomNavigation variant="commerce" active="sales" />
    </StitchScreen>
  );
}
