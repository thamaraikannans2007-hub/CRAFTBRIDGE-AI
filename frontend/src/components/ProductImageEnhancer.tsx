import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { getApiErrorMessage } from "../context/AuthContext";
import { MaterialIcon } from "./MaterialIcon";
import {
  downloadEnhancedProductImage,
  enhanceProductImage,
  getActiveProductImageEnhancementJob,
  getProductImages,
  selectProductImageVariant,
  uploadProductImage,
  waitForProductImageEnhancement,
  type ImageVariant,
  type ImageEnhancementOperation,
  type ProductImageRecord,
} from "../services/productImageService";

interface ProductImageEnhancerProps {
  productId: number;
}

interface ZoomedImage {
  url: string;
  label: string;
}

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

export function ProductImageEnhancer({ productId }: ProductImageEnhancerProps) {
  const [image, setImage] = useState<ProductImageRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isSelecting, setIsSelecting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [operation, setOperation] = useState<ImageEnhancementOperation>("auto");
  const [desiredIncrease, setDesiredIncrease] = useState<2 | 4>(2);
  const [errorMessage, setErrorMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [zoomedImage, setZoomedImage] = useState<ZoomedImage | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const displayImage = (record: ProductImageRecord | null) => {
    setImage(record);
  };

  useEffect(() => {
    let active = true;
    const loadImages = async () => {
      try {
        const images = await getProductImages(productId);
        if (!active) return;
        const latest = images.at(-1) || null;
        displayImage(latest);
        if (!latest || latest.processing_status !== "processing") return;
        setIsEnhancing(true);
        const jobId = await getActiveProductImageEnhancementJob(latest.id);
        if (!jobId) {
          setNotice("An image refinement is already processing. Reopen this panel shortly to check its status.");
          return;
        }
        const result = await waitForProductImageEnhancement(jobId, productId, latest.id);
        if (active) {
          displayImage(result.image);
          setNotice("Image refinement completed. Compare both versions and choose the listing photo.");
        }
      } catch (error) {
        if (active) setErrorMessage(getApiErrorMessage(error));
      } finally {
        if (active) {
          setIsLoading(false);
          setIsEnhancing(false);
        }
      }
    };
    void loadImages();
    return () => { active = false; };
  }, [productId]);

  useEffect(() => {
    if (!zoomedImage) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setZoomedImage(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [zoomedImage]);

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setErrorMessage("Choose a JPEG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setErrorMessage("Choose an image smaller than 10 MB.");
      return;
    }
    setErrorMessage("");
    setNotice("");
    setIsUploading(true);
    try {
      const uploaded = await uploadProductImage(productId, file);
      displayImage(uploaded);
      setNotice("Original image uploaded. It is stored separately and will not be changed by refinement.");
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsUploading(false);
    }
  };

  const handleSelectVariant = async (variant: ImageVariant) => {
    if (!image || image.selected_variant === variant || (variant === "enhanced" && !image.enhanced_image_url)) return;
    setIsSelecting(true);
    setErrorMessage("");
    setNotice("");
    try {
      const updated = await selectProductImageVariant(image.id, variant);
      displayImage(updated);
      setNotice(`${variant === "enhanced" ? "Refined" : "Original"} image selected for the product listing.`);
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsSelecting(false);
    }
  };

  const handleEnhance = async () => {
    if (!image || !image.original_image_url || isEnhancing || isUploading) return;
    setIsEnhancing(true);
    setErrorMessage("");
    setNotice("");
    try {
      const refined = await enhanceProductImage(productId, image.id, {
        operation,
        desiredIncrease,
      });
      displayImage(refined);
      setNotice("AI refinement completed. Compare both versions and choose the photo for your listing.");
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleDownload = async () => {
    if (!image?.enhanced_image_url) return;
    setIsDownloading(true);
    setErrorMessage("");
    try {
      const file = await downloadEnhancedProductImage(image.id);
      const objectUrl = URL.createObjectURL(file);
      const link = document.createElement("a");
      const extension = String(image.enhanced_metadata.format || "png").toLowerCase();
      link.href = objectUrl;
      link.download = `craftbridge-product-${productId}-refined.${extension === "jpeg" ? "jpg" : extension}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsDownloading(false);
    }
  };

  const zoomableImage = (url: string, label: string) => (
    <button
      type="button"
      onClick={() => setZoomedImage({ url, label })}
      aria-label={`Zoom ${label.toLowerCase()}`}
      className="group flex aspect-[4/3] w-full items-center justify-center bg-surface-container p-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <img src={url} alt={label} className="max-h-full max-w-full cursor-zoom-in object-contain transition group-hover:scale-[1.02]" />
    </button>
  );

  const enhancementControls = (
    <div className="w-full space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-xs font-semibold text-on-surface-variant" htmlFor={`enhancement-operation-${productId}`}>
          Enhancement mode
          <select
            id={`enhancement-operation-${productId}`}
            value={operation}
            disabled={isEnhancing}
            onChange={(event) => setOperation(event.currentTarget.value as ImageEnhancementOperation)}
            className="mt-1.5 min-h-10 w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm font-medium text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
          >
            <option value="auto">Automatic</option>
            <option value="restore">Restore details</option>
            <option value="upscale">Upscale</option>
            <option value="low_light">Low-light correction</option>
          </select>
        </label>
        {operation !== "low_light" && (
          <label className="block text-xs font-semibold text-on-surface-variant" htmlFor={`enhancement-scale-${productId}`}>
            Output scale
            <select
              id={`enhancement-scale-${productId}`}
              value={desiredIncrease}
              disabled={isEnhancing}
              onChange={(event) => setDesiredIncrease(Number(event.currentTarget.value) === 4 ? 4 : 2)}
              className="mt-1.5 min-h-10 w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm font-medium text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
            >
              <option value={2}>2×</option>
              <option value={4}>4×</option>
            </select>
          </label>
        )}
      </div>
      <p className="text-xs leading-5 text-on-surface-variant">
        Automatic checks image brightness and uses one model: Zero-DCE for dark photos or Real-ESRGAN for other photos.
      </p>
      <button
        type="button"
        disabled={!image || isUploading || isEnhancing || image.processing_status === "processing"}
        onClick={() => void handleEnhance()}
        className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-on-primary transition hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-wait disabled:opacity-60"
      >
        {isEnhancing ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-on-primary/30 border-t-on-primary" />
        ) : (
          <span aria-hidden="true">✨</span>
        )}
        {isEnhancing ? "AI is refining your image..." : image?.enhanced_image_url ? "Refine Again" : "Refine Image"}
      </button>
      {isEnhancing && <p role="status" aria-live="polite" className="text-center text-xs text-on-surface-variant">Your original image remains unchanged while the hosted AI Space processes a separate copy.</p>}
    </div>
  );

  return (
    <section aria-labelledby={`product-image-heading-${productId}`} className="rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-on-primary">Image</span>
          <div>
            <h3 id={`product-image-heading-${productId}`} className="font-semibold text-on-surface">Product photo refinement</h3>
            <p className="text-xs text-on-surface-variant">Upload and compare product photos, then choose which one appears in your listing.</p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button type="button" disabled={isUploading || isEnhancing} onClick={(event) => { event.stopPropagation(); cameraInputRef.current?.click(); }} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-outline-variant bg-surface px-3 text-sm font-semibold text-on-surface transition hover:bg-surface-container disabled:cursor-wait disabled:opacity-60">
            <MaterialIcon className="text-[18px]">photo_camera</MaterialIcon>
            Retake photo
          </button>
          <button type="button" disabled={isUploading || isEnhancing} onClick={(event) => { event.stopPropagation(); fileInputRef.current?.click(); }} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-outline-variant bg-surface px-3 text-sm font-semibold text-on-surface transition hover:bg-surface-container disabled:cursor-wait disabled:opacity-60">
            {isUploading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/20 border-t-primary" /> : <MaterialIcon className="text-[18px]">add_photo_alternate</MaterialIcon>}
            {isUploading ? "Uploading original..." : "Upload different"}
          </button>
        </div>
        <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" className="sr-only" aria-label="Retake product photo with camera" onChange={handleUpload} />
        <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="Choose product image" onChange={handleUpload} />
      </div>

      {errorMessage && <p role="alert" className="mb-3 rounded-lg border border-error/20 bg-error-container px-3 py-2.5 text-sm text-on-error-container">{errorMessage}</p>}
      {notice && <p role="status" className="mb-3 rounded-lg border border-tertiary/20 bg-tertiary/10 px-3 py-2.5 text-sm text-on-surface">{notice}</p>}

      {isLoading ? (
        <div role="status" className="flex min-h-32 items-center justify-center gap-3 rounded-xl bg-surface text-sm text-on-surface-variant"><span className="h-5 w-5 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />Loading product photos...</div>
      ) : !image ? (
        <div className="flex min-h-32 flex-col items-center justify-center rounded-xl bg-surface p-5 text-center text-sm text-on-surface-variant">
          <MaterialIcon className="mb-2 text-[28px] text-outline">image</MaterialIcon>
          Upload a photo to preview it here and start a refinement when you are ready.
        </div>
      ) : (
        <>
          <div className={`grid gap-3 ${image.enhanced_image_url ? "md:grid-cols-2" : "lg:grid-cols-[minmax(0,1.45fr)_minmax(260px,0.85fr)]"}`}>
            <figure className={`overflow-hidden rounded-xl border bg-surface ${image.selected_variant === "original" ? "border-primary ring-1 ring-primary/30" : "border-outline-variant"}`}>
              {zoomableImage(image.original_image_url, "Original product photo")}
              <figcaption className="flex items-center justify-between gap-2 border-t border-outline-variant/60 p-3">
                <span><span className="block text-[11px] font-bold uppercase tracking-wide text-on-surface-variant">Before</span><span className="block text-sm font-semibold text-on-surface">Original Image</span><span className="text-xs text-on-surface-variant">Unchanged source photo</span></span>
                <button type="button" disabled={isSelecting || image.selected_variant === "original"} onClick={() => void handleSelectVariant("original")} className={`min-h-9 rounded-lg px-3 text-xs font-semibold transition disabled:cursor-default ${image.selected_variant === "original" ? "bg-primary text-on-primary" : "border border-outline-variant text-on-surface hover:bg-surface-container"}`}>
                  {image.selected_variant === "original" ? "Kept for listing" : "Keep Original Image"}
                </button>
              </figcaption>
            </figure>

            {image.enhanced_image_url ? (
              <figure className={`overflow-hidden rounded-xl border bg-surface ${image.selected_variant === "enhanced" ? "border-primary ring-1 ring-primary/30" : "border-outline-variant"}`}>
                {zoomableImage(image.enhanced_image_url, "AI refined product photo")}
                <figcaption className="flex items-center justify-between gap-2 border-t border-outline-variant/60 p-3">
                  <span><span className="block text-[11px] font-bold uppercase tracking-wide text-on-surface-variant">After</span><span className="block text-sm font-semibold text-on-surface">AI Refined Image</span><span className="text-xs text-on-surface-variant">Separate copy · original preserved</span></span>
                  <button type="button" disabled={isSelecting || image.selected_variant === "enhanced"} onClick={() => void handleSelectVariant("enhanced")} className={`min-h-9 rounded-lg px-3 text-xs font-semibold transition disabled:cursor-default ${image.selected_variant === "enhanced" ? "bg-primary text-on-primary" : "border border-outline-variant text-on-surface hover:bg-surface-container"}`}>
                    {image.selected_variant === "enhanced" ? "In product listing" : "Use Refined Image"}
                  </button>
                </figcaption>
              </figure>
            ) : (
              <aside className="flex min-h-48 flex-col justify-center rounded-xl border border-outline-variant bg-surface p-5 lg:p-6" aria-label="Refine uploaded image">
                <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary"><MaterialIcon className="text-[22px]">auto_awesome</MaterialIcon></span>
                <h4 className="font-semibold text-on-surface">Improve your product photo</h4>
                <p className="mb-4 mt-1 text-sm text-on-surface-variant">Choose a refinement for this photo. The original is retained as a separate image.</p>
                {enhancementControls}
              </aside>
            )}
          </div>

          {image.enhanced_image_url && <div className="mt-4 border-t border-outline-variant/50 pt-4">{enhancementControls}</div>}

          {image.enhanced_image_url && (
            <div className="mt-4 flex flex-col gap-3 border-t border-outline-variant/50 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-2">
                <button type="button" disabled={isDownloading} onClick={() => void handleDownload()} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-outline-variant bg-surface px-3 text-sm font-semibold text-on-surface transition hover:bg-surface-container disabled:opacity-60">
                  {isDownloading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/20 border-t-primary" /> : <MaterialIcon className="text-[18px]">download</MaterialIcon>}
                  {isDownloading ? "Preparing download..." : "Download Refined Image"}
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {zoomedImage && <div role="dialog" aria-modal="true" aria-label={`Zoomed ${zoomedImage.label.toLowerCase()}`} className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4" onClick={() => setZoomedImage(null)}>
        <button type="button" autoFocus onClick={() => setZoomedImage(null)} aria-label="Close zoomed image" className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"><MaterialIcon>close</MaterialIcon></button>
        <img src={zoomedImage.url} alt={zoomedImage.label} className="max-h-full max-w-full object-contain" onClick={(event) => event.stopPropagation()} />
      </div>}
    </section>
  );
}
