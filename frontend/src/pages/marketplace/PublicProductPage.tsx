import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { AccountMenu } from "../../components/AccountMenu";
import { BottomNavigation } from "../../components/BottomNavigation";
import { ImageWithFallback } from "../../components/ImageWithFallback";
import { MaterialIcon } from "../../components/MaterialIcon";
import { getApiErrorMessage } from "../../context/AuthContext";
import { StitchScreen } from "../../layouts/StitchScreen";
import craftbridgeLogo from "../../assets/craftbridge-logo.jpeg";
import { getPublishedProduct, type PublicMarketplaceProduct } from "../../services/marketplaceService";

function currency(value: string) {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(amount)
    : "Price unavailable";
}

export default function PublicProductPage() {
  const { productId } = useParams();
  const [product, setProduct] = useState<PublicMarketplaceProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  const image = product?.images.find((item) => item.listing_image_url)?.listing_image_url ?? "";

  return (
    <StitchScreen id="marketplace-product-public" bodyClassName="flex min-h-screen flex-col bg-surface text-on-surface antialiased">
      <header data-api-integrated className="fixed inset-x-0 top-0 z-50 bg-surface/85 pt-safe shadow-[0_1px_8px_rgba(44,24,16,0.04)] backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between gap-3 px-margin-mobile">
          <Link to="/marketplace" className="flex min-w-0 items-center gap-space-sm">
            <ImageWithFallback alt="Craftora logo" className="h-8 w-auto shrink-0 object-contain" src={craftbridgeLogo} />
            <span className="font-headline-sm text-on-surface">Marketplace</span>
          </Link>
          <AccountMenu roleHint="customer" />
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
              <p className="text-2xl font-bold text-primary">{currency(product.price)}</p>
              <div className="rounded-xl bg-surface-container-low p-4">
                <h2 className="text-sm font-semibold text-on-surface">About this product</h2>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-on-surface-variant">{product.description}</p>
              </div>
              <p className="flex items-center gap-2 text-sm text-on-surface-variant"><MaterialIcon className="text-[18px]">inventory_2</MaterialIcon>{product.stock_quantity > 0 ? `${product.stock_quantity} available` : "Currently out of stock"}</p>
              {product.tags.length > 0 && <div className="flex flex-wrap gap-2">{product.tags.map((tag) => <span key={tag} className="rounded-full bg-surface-container px-3 py-1 text-xs text-on-surface-variant">{tag}</span>)}</div>}
            </div>
          </article>}
        </div>
      </main>
      <BottomNavigation variant="buyer" active="discover" />
    </StitchScreen>
  );
}
