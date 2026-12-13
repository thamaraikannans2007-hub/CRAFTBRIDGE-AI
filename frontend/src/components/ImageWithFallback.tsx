import { useState, type ImgHTMLAttributes } from "react";
import { MaterialIcon } from "./MaterialIcon";
import craftbridgeLogo from "../assets/craftbridge-logo.jpeg";
import lakshmiPotter from "../assets/lakshmi-potter.jpeg";
import terracottaOilLamp from "../assets/terracotta-oil-lamp.jpeg";
import terracottaWaterPot from "../assets/terracotta-water-pot.jpeg";
import leatherMojari from "../assets/leather-mojari.jpeg";

type ImageWithFallbackProps = ImgHTMLAttributes<HTMLImageElement> & { "data-alt"?: string };

function resolveLocalAsset(src: ImgHTMLAttributes<HTMLImageElement>["src"], alt: string) {
  if (typeof src !== "string" || !src.startsWith("http")) return src;

  const description = alt.toLowerCase();
  if (/craftora|craftbridge|brand logo/.test(description)) return craftbridgeLogo;
  if (/lakshmi|master potter/.test(description)) return lakshmiPotter;
  if (/oil lamp|diya/.test(description)) return terracottaOilLamp;
  if (/water pot|water pitcher/.test(description)) return terracottaWaterPot;
  if (/mojari|kolhapuri|leather slipper/.test(description)) return leatherMojari;

  return src;
}

export function ImageWithFallback({ alt = "", className = "", ...props }: ImageWithFallbackProps) {
  const [failed, setFailed] = useState(false);
  const effectiveAlt = alt || props["data-alt"] || "";
  const src = resolveLocalAsset(props.src, effectiveAlt);

  if (failed) {
    return (
      <span className={`image-fallback ${className}`} role="img" aria-label={effectiveAlt || "Image unavailable"}>
        <MaterialIcon>image</MaterialIcon>
      </span>
    );
  }

  return <img {...props} src={src} alt={effectiveAlt} className={className} onError={() => setFailed(true)} />;
}
