import type { FormEvent, KeyboardEvent, MouseEvent, ReactNode } from "react";
import { useNavigate } from "react-router";
import { useFeedback } from "../context/FeedbackContext";
import { routeForAction, routeForDataPath, routePaths } from "../utils/navigation";
import { DesktopSidebar } from "./DesktopSidebar";

const buyerScreens = new Set([
  "buyer-sahayak",
  "buyer-conversations",
  "marketplace-discover",
  "marketplace-product-public",
  "buyer-custom-request",
  "artisan-story",
  "leather-product",
]);

interface StitchScreenProps {
  id: string;
  bodyClassName: string;
  children: ReactNode;
}

function controlLabel(element: HTMLElement): string {
  const accessibleName = element.getAttribute("aria-label") || element.getAttribute("title");
  if (accessibleName) return accessibleName;
  const copy = element.cloneNode(true) as HTMLElement;
  copy.querySelectorAll(".material-symbols-outlined,[aria-hidden='true']").forEach((node) => node.remove());
  return (copy.textContent || "").replace(/\s+/g, " ").trim();
}

function contextualRoute(label: string, screenId: string): string | undefined {
  const lower = label.toLowerCase();
  if (buyerScreens.has(screenId) && screenId !== "buyer-sahayak" && /(voice|mic|ai sahayak|assistant)/.test(lower)) return routePaths.buyerAssistant;
  if (lower.includes("continue as artisan") || lower.includes("i'm an artisan")) return routePaths.artisanHub;
  if (lower.includes("continue as buyer") || lower.includes("i'm a buyer")) return routePaths.discover;
  if (screenId === "voice-stock-update" && lower.includes("confirm stock")) return routePaths.smartCatalog;
  if (screenId === "buyer-custom-request" && lower.includes("find suitable artisans")) return undefined;
  if (lower.includes("generate with ai")) return routePaths.productAnalysis;
  if (lower.includes("view generated catalog") || lower.includes("smart catalog")) return routePaths.smartCatalog;
  if (lower.includes("publish") && screenId === "artisan-product-review") return routePaths.publish;
  if (lower.includes("publish") && screenId === "artisan-sell-everywhere") return routePaths.marketplaceListing;
  if (lower.includes("terracotta water pot") && ["artisan-hub", "smart-catalog", "sell-everywhere"].includes(screenId)) return routePaths.productDetails;
  if (lower.includes("view piece") || lower.includes("view product")) return routePaths.productPage;
  if (lower.includes("request") && (lower.includes("custom") || lower.includes("bulk") || lower.includes("buyer"))) return routePaths.customRequest;
  return routeForAction(label);
}

export function StitchScreen({ id, bodyClassName, children }: StitchScreenProps) {
  const navigate = useNavigate();
  const { announce } = useFeedback();
  const hasDesktopSidebar = id !== "welcome";
  const sidebarVariant = buyerScreens.has(id) ? "buyer" : "artisan";

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    const origin = event.target;
    if (!(origin instanceof HTMLElement)) return;
    const control = origin.closest<HTMLElement>("a, button, [role='button']");
    if (!control) return;
    if (control.closest("[data-api-integrated]")) return;
    if (
      control instanceof HTMLButtonElement
      && control.type === "submit"
      && control.closest("form")?.hasAttribute("data-api-submit")
    ) return;

    const label = controlLabel(control);
    const anchor = control instanceof HTMLAnchorElement ? control : null;
    const isRoutedDataLink = Boolean(anchor?.dataset.path && routeForDataPath(anchor.dataset.path));
    const isLocalHashLink = Boolean(anchor?.getAttribute("href")?.startsWith("#"));
    if (anchor && anchor.href && !anchor.href.endsWith("#") && !isRoutedDataLink && !isLocalHashLink) return;
    const iconName = control.querySelector(".material-symbols-outlined")?.textContent?.trim() || "";
    const screen = event.currentTarget;

    const modalForTrigger: Record<string, string> = {
      "open-artisan-login": "artisan-modal",
      "open-buyer-login": "buyer-modal",
    };
    const modalToOpen = modalForTrigger[control.id];
    if (modalToOpen) {
      screen.querySelector<HTMLElement>(`#${modalToOpen}`)?.classList.remove("hidden");
      return;
    }

    if (control.id === "close-artisan-modal" || control.id === "close-buyer-modal") {
      control.closest<HTMLElement>("[role='dialog']")?.classList.add("hidden");
      return;
    }
    if (control.id === "faq-chat-btn" || control.id === "close-faq-chat") {
      const chat = screen.querySelector<HTMLElement>("#faq-chat-window");
      if (chat) chat.classList.toggle("hidden", control.id === "close-faq-chat");
      return;
    }
    if (control.id === "sound-toggle-btn") {
      const labelNode = screen.querySelector<HTMLElement>("#sound-toggle-label");
      const iconNode = screen.querySelector<HTMLElement>("#sound-toggle-icon");
      const soundOn = labelNode?.textContent?.trim() !== "Sound OFF";
      if (labelNode) labelNode.textContent = soundOn ? "Sound OFF" : "Sound ON";
      if (iconNode) iconNode.textContent = soundOn ? "volume_off" : "volume_up";
      return;
    }
    if (control.id === "audio-preview-btn") {
      control.classList.add("scale-110");
      window.setTimeout(() => control.classList.remove("scale-110"), 300);
      return;
    }

    const normalizedLabel = label.toLowerCase();
    const externalAction = (id === "marketplace-publish" && normalizedLabel.includes("publish"))
      || (id === "buyer-custom-request" && normalizedLabel.includes("find suitable artisans"));
    const dataPathDestination = control.dataset.path === "voice-ai-assistant" && buyerScreens.has(id)
      ? routePaths.buyerAssistant
      : control.dataset.path && routeForDataPath(control.dataset.path);
    const destination = !externalAction && (dataPathDestination || contextualRoute(label, id));

    if (destination) {
      event.preventDefault();
      navigate(destination);
      return;
    }

    if (anchor) event.preventDefault();
    if (control instanceof HTMLButtonElement && control.type === "submit") return;

    const className = typeof control.className === "string" ? control.className : "";
    if (iconName === "arrow_back" || /^back\b/i.test(label)) {
      const fallback = id === "leather-product" || id === "artisan-story" ? routePaths.discover : routePaths.artisanHub;
      if (window.history.state?.idx > 0) navigate(-1);
      else navigate(fallback);
      return;
    }

    if (/favorite|wishlist/i.test(`${label} ${iconName}`)) {
      const icon = control.querySelector(".material-symbols-outlined");
      const saved = control.getAttribute("aria-pressed") !== "true";
      control.setAttribute("aria-pressed", String(saved));
      if (icon) icon.textContent = saved ? "favorite" : "favorite_border";
      control.classList.toggle("text-primary", saved);
      announce(saved ? "Saved to your favorites." : "Removed from your favorites.");
      return;
    }

    if (/cart/i.test(label)) {
      announce("Added to your cart.");
      return;
    }
    if (/^(\+|add|add_circle|remove)$/.test(`${label} ${iconName}`.toLowerCase().trim())) {
      const count = control.parentElement?.querySelector<HTMLElement>("[data-count], .quantity-value, output");
      if (count) {
        const step = /remove/i.test(`${label} ${iconName}`) ? -1 : 1;
        count.textContent = String(Math.max(0, Number(count.dataset.count || count.textContent || 0) + step));
      }
      announce(/remove/i.test(`${label} ${iconName}`) ? "Selection updated." : "Added to your selection.");
      return;
    }

    if (control.matches(".lang-pill, .cat-chip, .timeline-btn, .size-pill, .day-chip")) {
      const groupClass = ["lang-pill", "cat-chip", "timeline-btn", "size-pill", "day-chip"].find((name) => control.classList.contains(name));
      const group = control.parentElement;
      group?.querySelectorAll<HTMLElement>(`.${groupClass}`).forEach((item) => {
        const active = item === control;
        item.setAttribute("aria-pressed", String(active));
        item.classList.remove("bg-primary", "text-on-primary", "bg-secondary", "text-inverse-on-surface", "ring-2", "ring-primary");
        item.classList.add(active ? (groupClass === "cat-chip" ? "bg-secondary" : "bg-primary") : "bg-surface-container");
        item.classList.add(active ? (groupClass === "cat-chip" ? "text-inverse-on-surface" : "text-on-primary") : "text-on-surface");
      });
      return;
    }
    if (control.matches(".skill-tag")) {
      const selected = control.getAttribute("aria-pressed") !== "true";
      control.setAttribute("aria-pressed", String(selected));
      control.classList.toggle("bg-primary", selected);
      control.classList.toggle("text-on-primary", selected);
      control.classList.toggle("bg-surface-container", !selected);
      control.classList.toggle("text-on-surface", !selected);
      return;
    }

    if (/share/i.test(label)) {
      announce("Share link copied when clipboard access is available.");
      return;
    }
    if (id === "marketplace-publish" && /publish/i.test(label)) {
      announce("Publishing is ready for marketplace account and listing API integration.");
      return;
    }
    if (id === "buyer-custom-request" && /find suitable artisans/i.test(label)) {
      announce("Your request is ready for artisan matching service integration.");
      return;
    }
    if (/buy now/i.test(label)) {
      announce("Checkout is ready for payment service integration.");
      return;
    }
    if (/send to artisan|transmit b2b sourcing brief/i.test(label)) {
      announce("Your message is ready for delivery service integration.");
      return;
    }
    if (/mic|record|voice|listen|speak|read aloud/i.test(`${label} ${iconName} ${className}`)) {
      announce("Voice capture and playback are ready for speech service integration.");
      return;
    }

    announce(label ? `${label} is ready for service integration.` : "This control is ready for service integration.");
  };

  const handleSubmit = (event: FormEvent<HTMLDivElement>) => {
    if (!(event.target instanceof HTMLFormElement)) return;
    if (event.target.hasAttribute("data-api-submit")) return;
    event.preventDefault();
    if (!event.target.reportValidity()) return;
    if (event.target.id === "artisan-form" || event.target.id === "buyer-form") {
      const role = event.target.id.startsWith("artisan") ? "Artisan" : "Buyer";
      event.currentTarget.querySelector<HTMLElement>(`#${event.target.id.replace("-form", "-login-toast")}`)?.classList.remove("hidden");
      announce(`${role} sign-in is ready for authentication service integration.`);
      return;
    }
    announce("Your information is ready to send to the matching service.");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const target = event.target;
    if (!(target instanceof HTMLElement) || target.getAttribute("role") !== "button") return;
    event.preventDefault();
    target.click();
  };

  return (
    <div data-screen={id} className={`stitch-screen ${bodyClassName} ${hasDesktopSidebar ? "md:pl-20 lg:pl-64" : ""}`} onClick={handleClick} onSubmit={handleSubmit} onKeyDown={handleKeyDown}>
      {hasDesktopSidebar && <DesktopSidebar variant={sidebarVariant} />}
      {children}
    </div>
  );
}

