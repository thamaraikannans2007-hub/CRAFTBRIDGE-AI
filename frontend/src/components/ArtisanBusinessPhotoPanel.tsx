import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getApiErrorMessage, useAuth } from "../context/AuthContext";
import { getArtisanProducts, type ArtisanProductOption } from "../services/productImageService";
import { MaterialIcon } from "./MaterialIcon";
import { ProductImageEnhancer } from "./ProductImageEnhancer";

export function ArtisanBusinessPhotoPanel() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [products, setProducts] = useState<ArtisanProductOption[]>([]);
  const [productId, setProductId] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (isAuthLoading) return;
    if (user?.role !== "artisan") {
      setProducts([]);
      setErrorMessage("");
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);
    getArtisanProducts()
      .then((items) => {
        if (!active) return;
        setProducts(items);
        setProductId(items[0] ? String(items[0].id) : "");
      })
      .catch((error: unknown) => {
        if (active) setErrorMessage(getApiErrorMessage(error));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, [isAuthLoading, user?.id, user?.role]);

  const selectedProduct = products.find((product) => String(product.id) === productId);

  return (
    <section aria-labelledby="business-product-photo-title" className="mt-5 rounded-xl border border-outline-variant/60 bg-surface-container-low p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-on-primary-fixed">
          <MaterialIcon className="text-[20px]">add_a_photo</MaterialIcon>
        </span>
        <div>
          <h3 id="business-product-photo-title" className="font-semibold text-on-surface">Product photo</h3>
          <p className="mt-0.5 text-xs text-on-surface-variant">Upload or retake a photo for one of your products, then compare the original and enhanced versions.</p>
        </div>
      </div>

      {isAuthLoading || isLoading ? (
        <div role="status" className="flex min-h-20 items-center justify-center gap-2 rounded-lg bg-surface text-sm text-on-surface-variant">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
          Loading your products...
        </div>
      ) : user?.role !== "artisan" ? (
        <div className="rounded-lg bg-surface p-4 text-sm text-on-surface-variant">
          <p>Sign in with an artisan account to load your products and manage product photos.</p>
          <Link to="/" className="mt-2 inline-flex min-h-9 items-center gap-1 font-semibold text-primary hover:underline">
            Go to sign in <MaterialIcon className="text-[18px]">arrow_forward</MaterialIcon>
          </Link>
        </div>
      ) : errorMessage ? (
        <p role="alert" className="rounded-lg border border-error/20 bg-error-container px-3 py-2.5 text-sm text-on-error-container">{errorMessage}</p>
      ) : products.length === 0 ? (
        <div className="rounded-lg bg-surface p-4 text-sm text-on-surface-variant">
          <p>Create a product draft before adding its photo.</p>
          <Link to="/artisan/products/voice" className="mt-2 inline-flex min-h-9 items-center gap-1 font-semibold text-primary hover:underline">
            Open Product Studio <MaterialIcon className="text-[18px]">arrow_forward</MaterialIcon>
          </Link>
        </div>
      ) : (
        <>
          <label className="mb-3 block max-w-xl space-y-1.5">
            <span className="text-xs font-semibold text-on-surface-variant">Choose a product</span>
            <select value={productId} onChange={(event) => setProductId(event.target.value)} className="min-h-10 w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/15">
              {products.map((product) => <option key={product.id} value={product.id}>{product.title}</option>)}
            </select>
          </label>
          {selectedProduct && <ProductImageEnhancer key={selectedProduct.id} productId={selectedProduct.id} />}
        </>
      )}
    </section>
  );
}
