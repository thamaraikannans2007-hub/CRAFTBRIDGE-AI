import { Link } from "react-router";
import { MaterialIcon } from "./MaterialIcon";
import { routePaths } from "../utils/navigation";

export type BottomNavigationVariant = "artisan" | "commerce" | "buyer";

interface BottomNavigationProps {
  variant: BottomNavigationVariant;
  active?: string;
}

function NavItem({ to, icon, label, active, className = "" }: { to: string; icon: string; label: string; active: boolean; className?: string }) {
  return (
    <Link
      aria-current={active ? "page" : undefined}
      to={to}
      className={`${className} ${active ? "text-primary font-bold" : "text-on-surface-variant hover:text-on-surface"}`.trim()}
    >
      <MaterialIcon>{icon}</MaterialIcon>
      <span className="font-label-sm text-label-sm mt-0.5">{label}</span>
    </Link>
  );
}

export function BottomNavigation({ variant, active }: BottomNavigationProps) {
  if (variant === "buyer") {
    return (
      <nav aria-label="Main navigation" className="fixed bottom-0 inset-x-0 z-50 pb-safe bg-surface/90 backdrop-blur-xl shadow-[0_-2px_12px_rgba(44,24,16,0.06)] md:hidden">
        <div className="flex items-center justify-around h-16 px-space-xs max-w-lg mx-auto">
          <NavItem to={routePaths.discover} icon="storefront" label="Discover" active={active === "discover"} className="flex flex-col items-center justify-center min-w-[3rem] min-h-[3rem] px-2 py-1 rounded-xl transition-all group [&_.material-symbols-outlined]:text-[24px]" />
          <NavItem to={routePaths.customRequest} icon="assignment" label="Request" active={active === "request"} className="flex flex-col items-center justify-center min-w-[3rem] min-h-[3rem] px-2 py-1 rounded-xl transition-all group [&_.material-symbols-outlined]:text-[24px]" />
          <div className="flex flex-col items-center justify-center -mt-5">
            <Link aria-label="Voice Bridge AI Assistant" to={routePaths.buyerAssistant} className="w-voice-touch-min h-voice-touch-min rounded-full bg-primary text-on-primary shadow-[0_8px_20px_-3px_rgba(159,60,22,0.35)] flex items-center justify-center hover:bg-primary-container active:scale-95 transition-all">
              <MaterialIcon className="text-[32px]">mic</MaterialIcon>
            </Link>
          </div>
          <NavItem to={routePaths.buyerPurchases} icon="shopping_bag" label="Purchases" active={active === "purchases"} className="flex flex-col items-center justify-center min-w-[3rem] min-h-[3rem] px-2 py-1 rounded-xl transition-all group [&_.material-symbols-outlined]:text-[24px]" />
          <NavItem to={routePaths.artisanStory} icon="auto_stories" label="Stories" active={active === "stories"} className="flex flex-col items-center justify-center min-w-[3rem] min-h-[3rem] px-2 py-1 rounded-xl transition-all group [&_.material-symbols-outlined]:text-[24px]" />
        </div>
      </nav>
    );
  }

  if (variant === "commerce") {
    return (
      <nav aria-label="Main navigation" className="fixed bottom-0 w-full z-50 pb-safe bg-surface/95 backdrop-blur-xl shadow-[0_-2px_12px_rgba(44,24,16,0.06)] md:hidden">
        <div className="flex justify-around items-end h-20 px-gutter-mobile relative">
          <NavItem to={routePaths.artisanHub} icon="cottage" label="Home" active={active === "home"} className="flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[48px] py-1 transition-colors [&_.material-symbols-outlined]:text-[24px]" />
          <NavItem to={routePaths.smartCatalog} icon="inventory_2" label="Products" active={active === "products"} className="flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[48px] py-1 transition-colors [&_.material-symbols-outlined]:text-[24px]" />
          <div className="relative -top-4 flex flex-col items-center justify-center">
            <Link aria-label="Voice Studio" to={routePaths.voiceProduct} className="w-voice-touch-min h-voice-touch-min rounded-full bg-primary text-on-primary flex items-center justify-center shadow-[0_8px_20px_-3px_rgba(159,60,22,0.45)] active:scale-95 transition-transform">
              <MaterialIcon className="text-[34px]">mic</MaterialIcon>
            </Link>
            <span className="font-label-sm text-label-sm text-primary font-bold mt-1">Voice</span>
          </div>
          <NavItem to={routePaths.artisanSales} icon="receipt_long" label="Sales" active={active === "sales"} className="flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[48px] py-1 transition-colors [&_.material-symbols-outlined]:text-[24px]" />
          <NavItem to={routePaths.assistant} icon="forum" label="Sahayak" active={active === "sahayak"} className="flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[48px] py-1 transition-colors [&_.material-symbols-outlined]:text-[24px]" />
        </div>
      </nav>
    );
  }

  return (
    <nav aria-label="Main navigation" className="fixed bottom-0 w-full z-50 pb-safe bg-surface/90 backdrop-blur-xl shadow-[0_-2px_12px_rgba(44,24,16,0.06)] md:hidden">
      <div className="flex items-center justify-between h-20 px-space-xs relative max-w-lg mx-auto">
        <NavItem to={routePaths.artisanHub} icon="cottage" label="Home" active={active === "home"} className="flex-1 min-h-[48px] flex flex-col items-center justify-center transition-colors py-1 [&_.material-symbols-outlined]:text-[22px]" />
        <NavItem to={routePaths.smartCatalog} icon="inventory_2" label="Products" active={active === "products"} className="flex-1 min-h-[48px] flex flex-col items-center justify-center transition-colors py-1 [&_.material-symbols-outlined]:text-[22px]" />
        <div className="flex-1 flex justify-center -mt-6">
          <Link aria-label="Voice and Camera Craft Cataloging" to={routePaths.voiceProduct} className="w-14 h-14 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-[0_8px_16px_rgba(159,60,22,0.35)] active:scale-95 transition-transform">
            <span className="relative flex items-center justify-center">
              <MaterialIcon className="text-[28px]">mic</MaterialIcon>
              <MaterialIcon className="text-[13px] absolute -bottom-1 -right-1 bg-tertiary text-on-tertiary rounded-full p-0.5">photo_camera</MaterialIcon>
            </span>
          </Link>
        </div>
        <NavItem to={routePaths.studioDashboard} icon="analytics" label="Business" active={active === "business"} className="flex-1 min-h-[48px] flex flex-col items-center justify-center transition-colors py-1 [&_.material-symbols-outlined]:text-[22px]" />
        <NavItem to={routePaths.assistant} icon="forum" label="AI Sahayak" active={active === "assistant"} className="flex-1 min-h-[48px] flex flex-col items-center justify-center transition-colors py-1 [&_.material-symbols-outlined]:text-[22px]" />
      </div>
    </nav>
  );
}
