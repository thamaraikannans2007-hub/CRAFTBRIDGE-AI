import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link } from "react-router";
import { AccountMenu } from "../../components/AccountMenu";
import { ArtisanBusinessPhotoPanel } from "../../components/ArtisanBusinessPhotoPanel";
import { BottomNavigation } from "../../components/BottomNavigation";
import { ImageWithFallback } from "../../components/ImageWithFallback";
import { MaterialIcon } from "../../components/MaterialIcon";
import { getApiErrorMessage, useAuth } from "../../context/AuthContext";
import { StitchScreen } from "../../layouts/StitchScreen";
import { apiClient } from "../../services/apiClient";
import type { ArtisanProfile } from "../../types/models";

interface DashboardProduct {
  id: number;
  title: string;
  description: string;
  category_detail: { name: string } | null;
  price: string;
  stock_quantity: number;
  is_published: boolean;
  images: Array<{ listing_image_url: string }>;
  updated_at: string;
}

interface ProductPage {
  results: DashboardProduct[];
}

function readProductResults(data: DashboardProduct[] | ProductPage): DashboardProduct[] {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.results)) return data.results;
  throw new Error("CraftBridge returned an invalid product list.");
}

function formatPrice(value: string): string {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "Price not set";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

function SetupStep({
  number,
  title,
  detail,
  action,
  to,
  complete,
  disabled = false,
}: {
  number: number;
  title: string;
  detail: string;
  action: string;
  to: string;
  complete: boolean;
  disabled?: boolean;
}) {
  return (
    <article className={`flex min-w-0 flex-col rounded-xl border p-4 transition-colors ${complete ? "border-tertiary/20 bg-tertiary-container/30" : "border-outline-variant/60 bg-surface-container-lowest"}`}>
      <div className="flex items-start justify-between gap-3">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${complete ? "bg-tertiary text-on-tertiary" : "bg-primary-fixed text-primary"}`}>
          {complete ? <MaterialIcon className="text-[20px]">check</MaterialIcon> : number}
        </span>
        <span className={`rounded-full px-2 py-1 text-[11px] font-semibold ${complete ? "bg-tertiary-container text-on-tertiary-container" : "bg-surface-container text-on-surface-variant"}`}>
          {complete ? "Done" : "Next step"}
        </span>
      </div>
      <h3 className="mt-3 font-semibold text-on-surface">{title}</h3>
      <p className="mt-1 min-h-10 text-xs leading-relaxed text-on-surface-variant">{detail}</p>
      {disabled ? (
        <span className="mt-3 inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-outline" aria-disabled="true">
          {action}<MaterialIcon className="text-[16px]">lock</MaterialIcon>
        </span>
      ) : (
        <Link to={to} className="mt-3 inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          {action}<MaterialIcon className="text-[16px]">arrow_forward</MaterialIcon>
        </Link>
      )}
    </article>
  );
}

export default function ArtisanHubPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<DashboardProduct[]>([]);
  const [profile, setProfile] = useState<ArtisanProfile | null>(null);
  const [productsLoading, setProductsLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(true);
  const [productsError, setProductsError] = useState("");
  const [profileError, setProfileError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    setProductsLoading(true);
    setProfileLoading(true);
    setProductsError("");
    setProfileError("");

    void apiClient.get<DashboardProduct[] | ProductPage>("/products/")
      .then(({ data }) => {
        if (active) setProducts(readProductResults(data));
      })
      .catch((error: unknown) => {
        if (!active) return;
        setProducts([]);
        setProductsError(getApiErrorMessage(error));
      })
      .finally(() => {
        if (active) setProductsLoading(false);
      });

    void apiClient.get<ArtisanProfile>("/artisans/profile/")
      .then(({ data }) => {
        if (active) setProfile(data);
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (axios.isAxiosError(error) && error.response?.status === 404) {
          setProfile(null);
          return;
        }
        setProfileError(getApiErrorMessage(error));
      })
      .finally(() => {
        if (active) setProfileLoading(false);
      });

    return () => { active = false; };
  }, [reload]);

  const publishedProducts = useMemo(() => products.filter((product) => product.is_published), [products]);
  const draftProducts = useMemo(() => products.filter((product) => !product.is_published), [products]);
  const featuredProduct = products[0];
  const productWithPhoto = products.find((product) => product.images.some((image) => image.listing_image_url));
  const hasPhoto = Boolean(productWithPhoto);
  const setupDone = Number(products.length > 0) + Number(hasPhoto) + Number(publishedProducts.length > 0);
  const setupPercent = Math.round((setupDone / 3) * 100);
  const greetingName = profile?.display_name?.trim().split(/\s+/)[0] || user?.first_name || "there";
  const locationLine = [profile?.craft, profile?.location || [profile?.city, profile?.state].filter(Boolean).join(", ")]
    .filter(Boolean)
    .join(" · ");

  return (
    <StitchScreen id="artisan-hub" bodyClassName="flex min-h-screen flex-col bg-surface font-body-md text-on-surface antialiased selection:bg-secondary-container">
      <header className="fixed top-0 z-50 w-full bg-surface/90 pt-safe shadow-[0_2px_8px_rgba(44,24,16,0.04)] backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between px-margin-mobile">
          <div className="flex items-center gap-space-sm">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-fixed text-primary" aria-hidden="true"><MaterialIcon className="text-[20px]">palette</MaterialIcon></div>
            <div className="flex flex-col"><span className="font-label-sm leading-none tracking-wider text-primary uppercase">Craftora</span><h1 className="font-headline-sm leading-tight text-on-surface">Artisan Hub</h1></div>
          </div>
          <AccountMenu roleHint="artisan" />
        </div>
      </header>

      <main className="relative w-full flex-1 bg-surface px-margin-mobile pt-20 pb-28">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-5">
          <section className="flex items-center justify-between gap-4 rounded-2xl bg-surface-container-lowest p-card-padding shadow-sm" aria-label="Artisan profile overview">
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-lg font-bold text-on-primary-fixed" aria-hidden="true">
                {(profile?.display_name || user?.full_name || user?.email || "A").trim().slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">Your workspace</p>
                <h2 className="truncate font-headline-lg-mobile text-on-surface">Welcome back, {greetingName}</h2>
                <p className="mt-0.5 truncate text-sm text-on-surface-variant">
                  {profileLoading ? "Loading your profile…" : locationLine || "Add your craft and location to your profile."}
                </p>
                {profileError && <p role="alert" className="mt-1 text-xs text-error">Profile could not be loaded: {profileError}</p>}
              </div>
            </div>
            <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary-container text-primary sm:flex" aria-hidden="true"><MaterialIcon className="text-[22px]">notifications_none</MaterialIcon></div>
          </section>

          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-surface-container-low via-surface-container to-secondary-container/50 p-5 shadow-sm sm:p-7">
            <div aria-hidden="true" className="absolute -right-16 -top-24 h-64 w-64 rounded-full border-[32px] border-white/30" />
            <div className="relative grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-lowest px-3 py-1 text-xs font-semibold text-primary shadow-sm"><MaterialIcon className="text-[16px]">auto_awesome</MaterialIcon>Craftora Studio</span>
                <h2 className="mt-3 font-headline-lg-mobile leading-tight text-on-surface sm:text-3xl">Bring your craft to more customers</h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-on-surface-variant">Create a product listing, add its photo, and publish it to your CraftBridge storefront when you’re ready.</p>
                {productsError ? (
                  <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-error/20 bg-error-container px-3 py-2.5 text-sm text-on-error-container">
                    <span className="min-w-0 flex-1">Your shop data could not load: {productsError}</span>
                    <button type="button" className="font-semibold underline" onClick={() => setReload((value) => value + 1)}>Retry</button>
                  </div>
                ) : (
                  <p className="mt-3 text-sm font-medium text-on-surface-variant" aria-live="polite">
                    {productsLoading ? "Loading your shop…" : `${products.length} ${products.length === 1 ? "product" : "products"} · ${publishedProducts.length} published · ${draftProducts.length} drafts`}
                  </p>
                )}
              </div>
              <div className="relative flex flex-col gap-2 sm:flex-row lg:min-w-[18rem] lg:flex-col">
                <Link to="/artisan/products/voice" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary-container px-5 font-semibold text-on-primary shadow-md transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
                  <MaterialIcon className="text-[21px]">mic</MaterialIcon>Add a product with voice
                </Link>
                <Link to="/artisan/products/new" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-primary/25 bg-surface-container-lowest/80 px-5 text-sm font-semibold text-primary transition hover:bg-surface-container-lowest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                  <MaterialIcon className="text-[19px]">photo_camera</MaterialIcon>Start with a photo
                </Link>
              </div>
            </div>
          </section>

          <section className="rounded-2xl bg-surface-container-lowest p-4 shadow-sm sm:p-5" aria-labelledby="shop-setup-title">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div><h2 id="shop-setup-title" className="font-headline-md text-on-surface">Your shop setup</h2><p className="mt-1 text-sm text-on-surface-variant">A few clear steps to get a listing ready for customers.</p></div>
              {!productsLoading && !productsError && <span className="rounded-full bg-secondary-container px-3 py-1 text-xs font-semibold text-on-secondary-container">{setupDone} of 3 complete</span>}
            </div>
            {productsLoading ? (
              <div role="status" className="flex min-h-24 items-center gap-3 text-sm text-on-surface-variant"><span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />Loading your setup steps…</div>
            ) : productsError ? (
              <p className="rounded-lg bg-surface-container-low p-3 text-sm text-on-surface-variant">Setup progress will appear when your product list loads.</p>
            ) : (
              <>
                <div className="mb-4 h-2 overflow-hidden rounded-full bg-surface-container" role="progressbar" aria-label="Shop setup progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={setupPercent}>
                  <div className="h-full rounded-full bg-gradient-to-r from-primary to-tertiary transition-[width] duration-500" style={{ width: `${setupPercent}%` }} />
                </div>
                <div className="grid gap-3 md:grid-cols-3">
                  <SetupStep number={1} title="Create a product listing" detail={products.length ? `${products.length} saved ${products.length === 1 ? "product" : "products"} in your catalog.` : "Add a title, description, and price for your handmade work."} action={products.length ? "Open your catalog" : "Create a listing"} to={products.length ? "/artisan/catalog" : "/artisan/products/voice"} complete={products.length > 0} />
                  <SetupStep number={2} title="Add a product photo" detail={hasPhoto ? "At least one product has a listing photo." : products.length ? "A clear photo helps customers understand your product." : "Create a product first, then add its photo."} action={hasPhoto ? "Manage product photos" : products.length ? "Go to photo studio" : "Create a product first"} to={products.length ? "#product-photo-panel" : "/artisan/products/new"} complete={hasPhoto} disabled={!products.length} />
                  <SetupStep number={3} title="Publish to CraftBridge" detail={publishedProducts.length ? `${publishedProducts.length} ${publishedProducts.length === 1 ? "listing is" : "listings are"} visible in the marketplace.` : products.length ? "Review a saved listing and publish when it is ready." : "Your saved listing will appear here when it is ready."} action={publishedProducts.length ? "View marketplace" : products.length ? "Review publishing" : "Create a product first"} to={publishedProducts.length ? "/marketplace" : products.length ? `/artisan/sell-everywhere?product_id=${draftProducts[0]?.id ?? products[0].id}` : "/artisan/products/voice"} complete={publishedProducts.length > 0} disabled={!products.length && publishedProducts.length === 0} />
                </div>
              </>
            )}
          </section>

          <nav aria-label="Artisan shortcuts" className="grid gap-3 sm:grid-cols-3">
            <Link to="/artisan/catalog" className="group flex min-h-24 items-center gap-3 rounded-xl bg-surface-container-lowest p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary-container text-secondary"><MaterialIcon className="text-[24px]">inventory_2</MaterialIcon></span>
              <span className="min-w-0 flex-1"><span className="block font-semibold text-on-surface group-hover:text-primary">My products</span><span className="mt-0.5 block text-xs text-on-surface-variant">{productsLoading ? "Loading catalog…" : productsError ? "Catalog unavailable" : `${products.length} saved ${products.length === 1 ? "item" : "items"}`}</span></span>
              <MaterialIcon className="text-[18px] text-outline group-hover:text-primary">arrow_forward</MaterialIcon>
            </Link>
            <Link to="/artisan/stock" className="group flex min-h-24 items-center gap-3 rounded-xl bg-surface-container-lowest p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-tertiary-fixed text-tertiary"><MaterialIcon className="text-[24px]">inventory</MaterialIcon></span>
              <span className="min-w-0 flex-1"><span className="block font-semibold text-on-surface group-hover:text-primary">Update stock</span><span className="mt-0.5 block text-xs text-on-surface-variant">Keep product quantities current</span></span>
              <MaterialIcon className="text-[18px] text-outline group-hover:text-primary">arrow_forward</MaterialIcon>
            </Link>
            <Link to="/artisan/assistant" className="group flex min-h-24 items-center gap-3 rounded-xl bg-surface-container-lowest p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-fixed text-primary"><MaterialIcon className="text-[24px]">smart_toy</MaterialIcon></span>
              <span className="min-w-0 flex-1"><span className="block font-semibold text-on-surface group-hover:text-primary">Ask AI Sahayak</span><span className="mt-0.5 block text-xs text-on-surface-variant">Get help with your craft workspace</span></span>
              <MaterialIcon className="text-[18px] text-outline group-hover:text-primary">arrow_forward</MaterialIcon>
            </Link>
          </nav>

          <section className="overflow-hidden rounded-2xl bg-surface-container-lowest shadow-sm" aria-labelledby="featured-product-title">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant/40 px-4 py-4 sm:px-5">
              <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-fixed text-primary"><MaterialIcon className="text-[22px]">palette</MaterialIcon></span><div><h2 id="featured-product-title" className="font-headline-sm text-on-surface">Your latest product</h2><p className="mt-0.5 text-xs text-on-surface-variant">A quick view of the most recent item in your catalog.</p></div></div>
              <Link to="/artisan/catalog" className="inline-flex min-h-9 items-center gap-1 rounded-lg px-3 text-sm font-semibold text-primary hover:bg-primary/5">View all products<MaterialIcon className="text-[17px]">arrow_forward</MaterialIcon></Link>
            </div>
            <div className="p-4 sm:p-5">
              {productsLoading ? <div role="status" className="flex min-h-28 items-center gap-3 text-sm text-on-surface-variant"><span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />Loading latest product…</div> : productsError ? (
                <div role="alert" className="rounded-xl border border-error/20 bg-error-container p-4 text-sm text-on-error-container"><p>We couldn’t load your latest product. Your saved listings have not been changed.</p><button type="button" onClick={() => setReload((value) => value + 1)} className="mt-2 font-semibold underline">Retry loading</button></div>
              ) : featuredProduct ? (
                <div className="grid gap-5 sm:grid-cols-[minmax(0,220px)_minmax(0,1fr)] sm:items-center">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-container">
                    {featuredProduct.images.find((image) => image.listing_image_url) ? <ImageWithFallback alt={featuredProduct.title} className="h-full w-full object-cover" src={featuredProduct.images.find((image) => image.listing_image_url)?.listing_image_url} /> : <div className="flex h-full items-center justify-center text-primary"><MaterialIcon className="text-[40px]">image</MaterialIcon></div>}
                    <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm ${featuredProduct.is_published ? "bg-tertiary-container text-on-tertiary-container" : "bg-surface-container-lowest text-on-surface-variant"}`}>
                      {featuredProduct.is_published ? "Published" : "Draft"}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="inline-flex rounded-full bg-surface-container px-2.5 py-1 text-xs font-medium text-on-surface-variant">{featuredProduct.category_detail?.name || "Category not set"}</p>
                    <h3 className="mt-2 break-words font-headline-lg-mobile text-on-surface">{featuredProduct.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-on-surface-variant">{featuredProduct.description}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                      <span className="font-headline-md font-bold text-primary">{formatPrice(featuredProduct.price)}</span>
                      <span className="inline-flex items-center gap-1.5 text-sm text-on-surface-variant"><MaterialIcon className="text-[18px]">inventory_2</MaterialIcon>{featuredProduct.stock_quantity} in stock</span>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link to="/artisan/catalog" className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-outline-variant px-3.5 text-sm font-semibold text-on-surface transition hover:bg-surface-container">Manage in catalog<MaterialIcon className="text-[17px]">edit</MaterialIcon></Link>
                      {featuredProduct.is_published ? (
                        <Link to={`/marketplace/products/${featuredProduct.id}`} className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-primary px-3.5 text-sm font-semibold text-on-primary transition hover:bg-primary-container">View public listing<MaterialIcon className="text-[17px]">open_in_new</MaterialIcon></Link>
                      ) : (
                        <Link to={`/artisan/sell-everywhere?product_id=${featuredProduct.id}`} className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-primary px-3.5 text-sm font-semibold text-on-primary transition hover:bg-primary-container">Review and publish<MaterialIcon className="text-[17px]">arrow_forward</MaterialIcon></Link>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-start gap-4 rounded-xl bg-gradient-to-r from-surface-container-low to-secondary-container/40 p-5 sm:flex-row sm:items-center sm:p-6">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary-fixed text-primary"><MaterialIcon className="text-[30px]">inventory_2</MaterialIcon></span>
                  <div className="min-w-0 flex-1"><h3 className="font-headline-sm text-on-surface">Your catalog starts with one handmade piece</h3><p className="mt-1 text-sm leading-relaxed text-on-surface-variant">Save a product draft, add its photo and price, then choose when it is ready to publish.</p></div>
                  <Link to="/artisan/products/voice" className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-on-primary shadow-sm transition hover:bg-primary-container"><MaterialIcon className="text-[18px]">add</MaterialIcon>Create first product</Link>
                </div>
              )}
            </div>
          </section>

          {!productsLoading && !productsError && products.length > 0 && <div id="product-photo-panel" className="scroll-mt-24"><ArtisanBusinessPhotoPanel /></div>}
        </div>
      </main>
      <BottomNavigation variant="artisan" active="home" />
    </StitchScreen>
  );
}
