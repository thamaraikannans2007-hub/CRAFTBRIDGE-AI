import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { AccountMenu } from "../../components/AccountMenu";
import { BottomNavigation } from "../../components/BottomNavigation";
import { ImageWithFallback } from "../../components/ImageWithFallback";
import { MaterialIcon } from "../../components/MaterialIcon";
import { getApiErrorMessage } from "../../context/AuthContext";
import { StitchScreen } from "../../layouts/StitchScreen";
import craftbridgeLogo from "../../assets/craftbridge-logo.jpeg";
import {
  getArtisanProducts,
  getMarketplaceChannels,
  prepareMarketplaceExport,
  publishProductToCraftBridge,
  unpublishProductFromCraftBridge,
  type ManualExport,
  type MarketplaceChannel,
  type PublishableProduct,
} from "../../services/productPublishingService";

function currency(value: string) {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(amount)
    : "Price not set";
}

function channelStatus(status: string) {
  const labels: Record<string, string> = {
    READY_TO_PUBLISH: "Ready to publish",
    PUBLISHED: "Published on CraftBridge",
    NOT_CONNECTED: "Not connected",
    PENDING_APPROVAL: "Approval required",
    MANUAL_ACTION_REQUIRED: "Manual publishing required",
    FAILED: "Action failed",
    UNSUPPORTED: "Unsupported",
  };
  return labels[status] ?? status.replaceAll("_", " ");
}

function channelIcon(key: string) {
  const icons: Record<string, string> = {
    craftbridge: "store",
    indiahandmade: "handshake",
    makers_india: "palette",
    ondc: "hub",
    flipkart: "shopping_cart_checkout",
    amazon: "shopping_bag",
  };
  return icons[key] ?? "storefront";
}

function saveJsonFile(name: string, value: unknown) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(value, null, 2)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function ChannelCard({
  channel,
  product,
  published,
  busy,
  onExport,
}: {
  channel: MarketplaceChannel;
  product: PublishableProduct;
  published: boolean;
  busy: boolean;
  onExport: (channel: MarketplaceChannel) => void;
}) {
  const isNative = channel.key === "craftbridge";
  const status = isNative ? (published ? "PUBLISHED" : "READY_TO_PUBLISH") : channel.status;
  const statusClasses = status === "PUBLISHED"
    ? "bg-tertiary-container text-on-tertiary-container"
    : status === "READY_TO_PUBLISH"
      ? "bg-secondary-container text-on-secondary-container"
      : "bg-surface-container-high text-on-surface-variant";

  return (
    <article className="relative flex flex-col gap-space-sm rounded-xl bg-surface-container-lowest p-card-padding shadow-sm">
      <div className="flex items-start justify-between gap-space-sm">
        <div className="flex min-w-0 items-center gap-space-sm">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-fixed text-primary shadow-sm">
            <MaterialIcon className="text-[26px]">{channelIcon(channel.key)}</MaterialIcon>
          </div>
          <div className="min-w-0">
            <h3 className="truncate font-headline-sm text-on-surface">{channel.name}</h3>
            <p className="text-xs text-on-surface-variant">{isNative ? "CraftBridge marketplace" : "External marketplace"}</p>
          </div>
        </div>
        <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${statusClasses}`}>
          <MaterialIcon className="text-[14px]">{status === "PUBLISHED" ? "check_circle" : isNative ? "task_alt" : "open_in_new"}</MaterialIcon>
          {channelStatus(status)}
        </span>
      </div>

      <p className="text-sm leading-relaxed text-on-surface-variant">{channel.status_note}</p>

      {isNative ? (
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
          {published ? (
            <>
              {channel.external_product_url && <a href={channel.external_product_url} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-container">
                <MaterialIcon className="text-[18px]">open_in_new</MaterialIcon>View public product
              </a>}
              <p className="text-xs text-tertiary">Published product #{product.id}</p>
            </>
          ) : (
            <span className="text-xs text-on-surface-variant">Publishing validates product details, image, inventory, and your artisan account.</span>
          )}
        </div>
      ) : (
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
          <button type="button" disabled={!published || busy} onClick={() => onExport(channel)} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-primary/30 bg-surface px-4 text-sm font-semibold text-primary transition hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-50">
            {busy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/20 border-t-primary" aria-hidden="true" /> : <MaterialIcon className="text-[18px]">download</MaterialIcon>}
            {busy ? "Preparing export..." : "Prepare listing export"}
          </button>
          <a href={channel.seller_portal_url} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-1 rounded-lg px-3 text-sm font-semibold text-on-surface-variant hover:bg-surface-container">
            Seller portal <MaterialIcon className="text-[16px]">open_in_new</MaterialIcon>
          </a>
          {!published && <span className="w-full text-xs text-on-surface-variant">Publish to CraftBridge first. This prepares data only; it does not publish externally.</span>}
        </div>
      )}
    </article>
  );
}

export default function SellEverywherePage() {
  const [searchParams] = useSearchParams();
  const requestedProductId = searchParams.get("product_id") ?? "";
  const [products, setProducts] = useState<PublishableProduct[]>([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [channels, setChannels] = useState<MarketplaceChannel[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [channelsLoading, setChannelsLoading] = useState(false);
  const [pageError, setPageError] = useState("");
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [unpublishing, setUnpublishing] = useState(false);
  const [exportingChannel, setExportingChannel] = useState("");
  const [exportPreview, setExportPreview] = useState<ManualExport | null>(null);
  const [copyMessage, setCopyMessage] = useState("");

  const selectedProduct = useMemo(
    () => products.find((product) => String(product.id) === selectedProductId) ?? null,
    [products, selectedProductId],
  );

  const loadProducts = useCallback(async () => {
    setProductsLoading(true);
    setPageError("");
    try {
      const items = await getArtisanProducts();
      setProducts(items);
      const preferredId = requestedProductId && items.some((item) => String(item.id) === requestedProductId)
        ? requestedProductId
        : String(items[0]?.id ?? "");
      setSelectedProductId(preferredId);
      if (requestedProductId && !items.some((item) => String(item.id) === requestedProductId)) {
        setPageError("That product was not found in your artisan catalog. Choose one of your products below.");
      }
    } catch (error) {
      setPageError(getApiErrorMessage(error));
    } finally {
      setProductsLoading(false);
    }
  }, [requestedProductId]);

  useEffect(() => { void loadProducts(); }, [loadProducts]);

  const loadChannels = useCallback(async () => {
    if (!selectedProduct) {
      setChannels([]);
      return;
    }
    setChannelsLoading(true);
    try {
      const result = await getMarketplaceChannels(selectedProduct.id);
      setChannels(result);
    } catch (error) {
      setActionError(getApiErrorMessage(error));
    } finally {
      setChannelsLoading(false);
    }
  }, [selectedProduct]);

  useEffect(() => { void loadChannels(); }, [loadChannels]);

  const handlePublish = async () => {
    if (!selectedProduct || publishing) return;
    setActionError("");
    setNotice("");
    setPublishing(true);
    try {
      const result = await publishProductToCraftBridge(selectedProduct.id);
      setProducts((current) => current.map((product) => product.id === result.id ? result : product));
      setNotice(`Product #${result.product_id} is published to the CraftBridge marketplace.`);
      await loadChannels();
    } catch (error) {
      setActionError(getApiErrorMessage(error));
    } finally {
      setPublishing(false);
    }
  };

  const handleUnpublish = async () => {
    if (!selectedProduct || unpublishing) return;
    setActionError("");
    setNotice("");
    setUnpublishing(true);
    try {
      const result = await unpublishProductFromCraftBridge(selectedProduct.id);
      setProducts((current) => current.map((product) => product.id === result.id ? result : product));
      setNotice("The product is no longer visible in the CraftBridge marketplace.");
      await loadChannels();
    } catch (error) {
      setActionError(getApiErrorMessage(error));
    } finally {
      setUnpublishing(false);
    }
  };

  const handleExport = async (channel: MarketplaceChannel) => {
    if (!selectedProduct || exportingChannel) return;
    setActionError("");
    setNotice("");
    setExportingChannel(channel.key);
    try {
      const prepared = await prepareMarketplaceExport(channel.key, selectedProduct.id);
      setExportPreview(prepared);
      setNotice(`${channel.name} export prepared. No external listing was published.`);
      await loadChannels();
    } catch (error) {
      setActionError(getApiErrorMessage(error));
    } finally {
      setExportingChannel("");
    }
  };

  const handleCopy = async () => {
    if (!exportPreview) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(exportPreview.product, null, 2));
      setCopyMessage("Product data copied.");
    } catch {
      setCopyMessage("Clipboard access is unavailable. Download the JSON file instead.");
    }
  };

  const publishedCount = channels.filter((channel) => channel.status === "PUBLISHED").length;
  const productImage = selectedProduct?.images.find((image) => image.listing_image_url)?.listing_image_url ?? "";
  return (
    <StitchScreen id="sell-everywhere" bodyClassName="min-h-screen bg-surface font-body-md text-on-surface antialiased">
      <header data-api-integrated className="fixed top-0 z-50 w-full bg-surface/90 pt-safe shadow-[0_1px_8px_rgba(44,24,16,0.04)] backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between px-margin-mobile">
          <div className="flex items-center gap-space-sm">
            <ImageWithFallback alt="CraftBridge logo" className="h-8 w-auto object-contain" src={craftbridgeLogo} />
            <div className="flex flex-col">
              <span className="font-label-sm leading-none tracking-wider text-primary">CRAFTORA</span>
              <h1 className="font-headline-sm leading-tight text-on-surface">Products</h1>
            </div>
          </div>
          <AccountMenu roleHint="artisan" />
        </div>
      </header>

      <main data-api-integrated className="min-h-screen w-full bg-surface px-margin-mobile pb-28 pt-20">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-space-md">
          <div className="flex flex-col gap-space-sm">
            <Link className="inline-flex w-fit items-center gap-1 py-1 font-label-md text-primary transition-colors hover:text-primary-container" to="/artisan/catalog">
              <MaterialIcon className="text-[18px]">arrow_back</MaterialIcon> Smart Catalog
            </Link>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-headline-lg-mobile tracking-tight text-on-surface">Sell Everywhere</h2>
                <p className="mt-0.5 text-sm text-on-surface-variant">Publish to CraftBridge and prepare accurate exports for other seller portals.</p>
              </div>
              <div aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-secondary-container text-primary shadow-sm">
                <MaterialIcon className="text-[22px]">hub</MaterialIcon>
              </div>
            </div>
          </div>

          {productsLoading ? <div role="status" className="flex min-h-36 items-center justify-center gap-3 rounded-xl bg-surface-container p-6 text-sm text-on-surface-variant">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-primary/20 border-t-primary" /> Loading your products...
          </div> : products.length === 0 ? <section className="rounded-xl border border-outline-variant bg-surface-container-low p-6">
            <h3 className="font-semibold text-on-surface">No products to publish yet</h3>
            <p className="mt-1 text-sm text-on-surface-variant">Create and save a product first. Your saved products will appear here.</p>
            <Link to="/artisan/products/voice" className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-container">
              <MaterialIcon className="text-[18px]">add</MaterialIcon>Create a product
            </Link>
          </section> : <>
            <section aria-label="Product selection" className="flex flex-col gap-space-sm rounded-xl bg-surface-container p-space-sm shadow-sm sm:flex-row sm:items-center">
              {productImage ? <ImageWithFallback alt={selectedProduct?.title ?? "Product"} className="h-20 w-20 shrink-0 rounded-lg object-cover shadow-sm" src={productImage} /> : <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-surface-container-high text-on-surface-variant"><MaterialIcon>image</MaterialIcon></div>}
              <div className="min-w-0 flex-1">
                <label htmlFor="sell-everywhere-product" className="mb-1 block text-xs font-semibold text-on-surface-variant">Choose a product from your catalog</label>
                <select id="sell-everywhere-product" value={selectedProductId} onChange={(event) => { setSelectedProductId(event.target.value); setNotice(""); setActionError(""); setExportPreview(null); }} className="min-h-10 w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 text-sm text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/15">
                  {products.map((product) => <option key={product.id} value={product.id}>#{product.id} · {product.title}{product.is_published ? " (Published)" : " (Draft)"}</option>)}
                </select>
                {selectedProduct && <div className="mt-1 flex flex-wrap items-baseline gap-x-2 text-sm">
                  <span className="font-bold text-primary">{currency(selectedProduct.price)}</span>
                  <span className="text-on-surface-variant">{selectedProduct.category_detail?.name ?? "Category not set"} · {selectedProduct.stock_quantity} in stock</span>
                </div>}
              </div>
              <span className="shrink-0 rounded-full bg-surface-container-lowest px-3 py-1 text-xs font-semibold text-on-surface-variant">{publishedCount} published</span>
            </section>

            <div className="flex items-center justify-between pt-1">
              <h3 className="font-headline-sm text-on-surface">Publishing destinations</h3>
              <span className="rounded-full bg-surface-container px-2.5 py-1 text-xs font-semibold text-on-surface-variant">{channels.length || 6} channels</span>
            </div>

            {pageError && <div role="alert" className="rounded-lg border border-error/20 bg-error-container px-3 py-2.5 text-sm text-on-error-container">{pageError} <button type="button" onClick={() => { void loadProducts(); }} className="ml-1 font-semibold underline">Retry</button></div>}
            {actionError && <p role="alert" className="rounded-lg border border-error/20 bg-error-container px-3 py-2.5 text-sm text-on-error-container">{actionError}</p>}
            {notice && <p role="status" className="rounded-lg border border-tertiary/20 bg-tertiary-container/50 px-3 py-2.5 text-sm text-on-tertiary-container">{notice}</p>}

            {channelsLoading && <p role="status" className="text-xs text-on-surface-variant">Refreshing channel status...</p>}

            {channels.length > 0 && <div className="grid gap-space-md lg:grid-cols-2">
              {channels.map((channel) => <div key={channel.key}>
                <ChannelCard channel={channel} product={selectedProduct!} published={selectedProduct!.is_published} busy={exportingChannel === channel.key} onExport={(item) => { void handleExport(item); }} />
                {channel.key === "craftbridge" && !selectedProduct!.is_published && <button type="button" disabled={publishing || !selectedProduct} onClick={() => { void handlePublish(); }} className="mt-3 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-base font-bold text-on-primary shadow-[0_4px_14px_rgba(159,60,22,0.25)] transition hover:bg-primary-container active:scale-[0.99] disabled:cursor-wait disabled:opacity-60">
                  {publishing ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-on-primary/25 border-t-on-primary" /> : <MaterialIcon className="text-[20px]">rocket_launch</MaterialIcon>}
                  {publishing ? "Publishing to CraftBridge..." : "Publish Product"}
                </button>}
                {channel.key === "craftbridge" && selectedProduct!.is_published && <button type="button" disabled={unpublishing} onClick={() => { void handleUnpublish(); }} className="mt-3 min-h-10 rounded-lg border border-error/30 px-4 text-sm font-semibold text-error hover:bg-error-container disabled:opacity-60">
                  {unpublishing ? "Unpublishing..." : "Unpublish from CraftBridge"}
                </button>}
              </div>)}
            </div>}

            <aside className="flex items-start gap-space-sm rounded-xl bg-primary/5 p-space-sm">
              <MaterialIcon className="mt-0.5 text-[20px] text-primary">info</MaterialIcon>
              <div>
                <h3 className="font-semibold text-on-surface">External channels are not connected</h3>
                <p className="mt-1 text-sm leading-relaxed text-on-surface-variant">CraftBridge publishing works here. Other destinations require their own seller onboarding and authorized access. Exports contain only product details you provided; no SKU, tax code, dimensions, fees, or certifications are invented. There is no automatic price or inventory sync.</p>
              </div>
            </aside>
          </>}
        </div>
      </main>

      <BottomNavigation variant="commerce" active="products" />

      {exportPreview && <div data-api-integrated className="fixed inset-0 z-[70] flex items-center justify-center bg-scrim/50 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) { setExportPreview(null); setCopyMessage(""); } }}>
        <section aria-labelledby="manual-export-title" aria-modal="true" className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded-2xl bg-surface p-5 shadow-xl" role="dialog">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="manual-export-title" className="font-headline-sm text-on-surface">{exportPreview.marketplace_name} listing export</h2>
              <p className="mt-1 text-sm text-on-surface-variant">Prepared for manual entry. This has not been sent to the marketplace.</p>
            </div>
            <button type="button" aria-label="Close export preview" onClick={() => { setExportPreview(null); setCopyMessage(""); }} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-surface-container"><MaterialIcon>close</MaterialIcon></button>
          </div>
          <div className="mt-4 rounded-lg bg-surface-container-low p-3">
            <dl className="grid gap-2 text-sm sm:grid-cols-2">
              <div><dt className="text-xs text-on-surface-variant">Title</dt><dd className="font-medium text-on-surface">{String(exportPreview.product.title ?? "")}</dd></div>
              <div><dt className="text-xs text-on-surface-variant">Price</dt><dd className="font-medium text-on-surface">{currency(String(exportPreview.product.selling_price ?? ""))}</dd></div>
              <div><dt className="text-xs text-on-surface-variant">Category</dt><dd className="font-medium text-on-surface">{String(exportPreview.product.category ?? "Not set")}</dd></div>
              <div><dt className="text-xs text-on-surface-variant">Images</dt><dd className="font-medium text-on-surface">{Array.isArray(exportPreview.product.images) ? exportPreview.product.images.length : 0}</dd></div>
            </dl>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-on-surface-variant">The seller portal may request additional structured details: {exportPreview.unstructured_fields.join("; ")}.</p>
          <pre className="mt-3 max-h-64 overflow-auto rounded-lg bg-surface-container-low p-3 text-xs text-on-surface">{JSON.stringify(exportPreview.product, null, 2)}</pre>
          {copyMessage && <p role="status" className="mt-2 text-sm text-on-surface-variant">{copyMessage}</p>}
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <button type="button" onClick={() => { void handleCopy(); }} className="min-h-10 rounded-lg border border-outline-variant px-4 text-sm font-semibold text-on-surface hover:bg-surface-container">Copy product data</button>
            <button type="button" onClick={() => saveJsonFile(`craftbridge-${exportPreview.marketplace}-${selectedProduct?.id ?? "product"}.json`, exportPreview.product)} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-container"><MaterialIcon className="text-[18px]">download</MaterialIcon>Download JSON</button>
            <a href={exportPreview.seller_portal_url} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-primary/30 px-4 text-sm font-semibold text-primary hover:bg-primary/5">Open seller portal<MaterialIcon className="text-[16px]">open_in_new</MaterialIcon></a>
          </div>
        </section>
      </div>}
    </StitchScreen>
  );
}
