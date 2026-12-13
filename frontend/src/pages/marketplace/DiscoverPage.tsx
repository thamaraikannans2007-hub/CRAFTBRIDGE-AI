import { useEffect, useState } from "react";
import { Link } from "react-router";
import { AccountMenu } from "../../components/AccountMenu";
import { BottomNavigation } from "../../components/BottomNavigation";
import { ImageWithFallback } from "../../components/ImageWithFallback";
import { MaterialIcon } from "../../components/MaterialIcon";
import { getApiErrorMessage } from "../../context/AuthContext";
import { StitchScreen } from "../../layouts/StitchScreen";
import craftbridgeLogo from "../../assets/craftbridge-logo.jpeg";
import { getPublicMarketplaceCategories, getPublishedProducts, type PublicMarketplaceCategory, type PublicMarketplaceProduct } from "../../services/marketplaceService";

function currency(value: string) {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(amount)
    : "Price unavailable";
}

function ProductCard({ product }: { product: PublicMarketplaceProduct }) {
  const image = product.images.find((item) => item.listing_image_url)?.listing_image_url ?? "";
  const purchaseLabel = product.purchase_mode === "auction" ? "Auction" : product.purchase_mode === "booking" ? "Booking offer" : "Buy now";
  const displayPrice = product.purchase_mode === "auction"
    ? product.auction_details?.starting_price ?? product.price
    : product.purchase_mode === "booking"
      ? product.booking_details?.booking_price ?? product.price
      : product.price;
  return (
    <Link to={`/marketplace/products/${product.id}`} className="group overflow-hidden rounded-2xl bg-surface-container-lowest shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] bg-surface-container">
        {image ? <ImageWithFallback alt={product.title} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]" src={image} /> : <div className="flex h-full w-full items-center justify-center text-outline"><MaterialIcon className="text-[40px]">image</MaterialIcon></div>}
        {product.category_detail?.name && <span className="absolute left-3 top-3 rounded-full bg-surface-container-lowest/90 px-2.5 py-1 text-xs font-semibold text-on-surface shadow-sm">{product.category_detail.name}</span>}
        <span className="absolute right-3 top-3 rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-on-primary shadow-sm">{purchaseLabel}</span>
      </div>
      <div className="space-y-2 p-4">
        <h2 className="line-clamp-2 font-headline-sm leading-snug text-on-surface">{product.title}</h2>
        <p className="line-clamp-2 text-sm leading-relaxed text-on-surface-variant">{product.description}</p>
        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="font-headline-sm font-bold text-primary">{currency(displayPrice)}{product.purchase_mode === "auction" ? " start" : product.purchase_mode === "booking" ? " booking" : ""}</span>
          <span className="truncate text-xs text-on-surface-variant">{product.artisan?.name || "CraftBridge artisan"}</span>
        </div>
      </div>
    </Link>
  );
}

export default function DiscoverPage() {
  const [categories, setCategories] = useState<PublicMarketplaceCategory[]>([]);
  const [products, setProducts] = useState<PublicMarketplaceProduct[]>([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    getPublicMarketplaceCategories()
      .then((items) => { if (active) setCategories(items); })
      .catch(() => { if (active) setCategories([]); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(searchInput.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    getPublishedProducts({ search, category })
      .then((items) => { if (active) setProducts(items); })
      .catch((requestError: unknown) => { if (active) setError(getApiErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [category, reloadKey, search]);

  return (
    <StitchScreen id="marketplace-discover" bodyClassName="flex min-h-screen flex-col bg-surface text-on-surface antialiased">
      <header data-api-integrated className="fixed inset-x-0 top-0 z-50 bg-surface/85 pt-safe shadow-[0_1px_8px_rgba(44,24,16,0.04)] backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between gap-3 px-margin-mobile">
          <Link to="/marketplace" className="flex min-w-0 items-center gap-space-sm">
            <ImageWithFallback alt="Craftora logo" className="h-8 w-auto shrink-0 object-contain" src={craftbridgeLogo} />
            <div className="min-w-0">
              <span className="block truncate font-label-sm uppercase tracking-wider text-primary">Craftora</span>
              <span className="block truncate font-headline-sm text-on-surface">Marketplace</span>
            </div>
          </Link>
          <AccountMenu roleHint="customer" />
        </div>
      </header>

      <main className="flex-1 bg-surface px-margin-mobile pb-28 pt-20">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-space-md">
          <section className="flex flex-col gap-3">
            <h1 className="font-headline-lg-mobile tracking-tight text-on-surface">Discover handmade products</h1>
            <p className="text-sm text-on-surface-variant">Browse products published by CraftBridge artisans.</p>
            <form data-api-integrated className="flex gap-2" onSubmit={(event) => { event.preventDefault(); setSearch(searchInput.trim()); }}>
              <label className="flex min-h-12 flex-1 items-center gap-2 rounded-xl bg-surface-container-lowest px-3 shadow-sm">
                <MaterialIcon className="text-[22px] text-outline">search</MaterialIcon>
                <input aria-label="Search published products" className="w-full bg-transparent text-sm text-on-surface outline-none placeholder:text-on-surface-variant/70" onChange={(event) => setSearchInput(event.target.value)} placeholder="Search products or artisans" value={searchInput} />
              </label>
              <button type="submit" className="min-h-12 rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-container">Search</button>
            </form>
          </section>

          <div data-api-integrated aria-label="Product categories" className="flex gap-2 overflow-x-auto pb-1" role="tablist">
            <button type="button" role="tab" aria-selected={!category} onClick={() => setCategory("")} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${!category ? "bg-secondary text-on-secondary" : "bg-surface-container text-on-surface hover:bg-surface-variant"}`}>All categories</button>
            {categories.map((item) => <button key={item.id} type="button" role="tab" aria-selected={category === item.slug} onClick={() => setCategory(category === item.slug ? "" : item.slug)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${category === item.slug ? "bg-secondary text-on-secondary" : "bg-surface-container text-on-surface hover:bg-surface-variant"}`}>{item.name}</button>)}
          </div>

          <section aria-live="polite" aria-busy={loading}>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="font-headline-sm text-on-surface">Published products</h2>
              {!loading && <span className="text-xs text-on-surface-variant">{products.length} shown</span>}
            </div>
            {error && <div role="alert" className="rounded-lg border border-error/20 bg-error-container px-3 py-3 text-sm text-on-error-container">{error} <button type="button" onClick={() => setReloadKey((value) => value + 1)} className="ml-1 font-semibold underline">Retry</button></div>}
            {loading && <div role="status" className="flex min-h-40 items-center justify-center gap-3 text-sm text-on-surface-variant"><span className="h-5 w-5 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />Loading published products...</div>}
            {!loading && !error && products.length === 0 && <div className="rounded-xl bg-surface-container-low p-6 text-center">
              <MaterialIcon className="text-[34px] text-outline">storefront</MaterialIcon>
              <h3 className="mt-2 font-semibold text-on-surface">No published products found</h3>
              <p className="mt-1 text-sm text-on-surface-variant">Try a different search or category. Artisan drafts remain private until published.</p>
            </div>}
            {!loading && !error && products.length > 0 && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>}
          </section>
        </div>
      </main>
      <BottomNavigation variant="buyer" active="discover" />
    </StitchScreen>
  );
}
