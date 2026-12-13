import { NavLink, useNavigate } from "react-router";
import { useState } from "react";
import craftbridgeLogo from "../assets/craftbridge-logo.jpeg";
import { MaterialIcon } from "../components/MaterialIcon";
import { routePaths } from "../utils/navigation";
import { useAuth } from "../context/AuthContext";

type SidebarVariant = "artisan" | "buyer";

interface SidebarLink {
  label: string;
  icon: string;
  to: string;
}

const artisanLinks: SidebarLink[] = [
  { label: "Overview", icon: "cottage", to: routePaths.artisanHub },
  { label: "Products", icon: "inventory_2", to: routePaths.smartCatalog },
  { label: "Sales & bookings", icon: "receipt_long", to: routePaths.artisanSales },
  { label: "Add with voice", icon: "mic", to: routePaths.voiceProduct },
  { label: "Business overview", icon: "analytics", to: routePaths.studioDashboard },
  { label: "Work & gigs", icon: "handyman", to: routePaths.workAvailability },
  { label: "Sell everywhere", icon: "storefront", to: routePaths.sellEverywhere },
  { label: "AI Sahayak", icon: "forum", to: routePaths.assistant },
];

const buyerLinks: SidebarLink[] = [
  { label: "Discover", icon: "storefront", to: routePaths.discover },
  { label: "Cart & purchases", icon: "shopping_bag", to: routePaths.buyerPurchases },
  { label: "Custom requests", icon: "assignment", to: routePaths.customRequest },
  { label: "Conversations", icon: "forum", to: routePaths.conversations },
  { label: "Craft stories", icon: "auto_stories", to: routePaths.artisanStory },
  { label: "AI Sahayak", icon: "mic", to: routePaths.buyerAssistant },
];

function SidebarItem({ item }: { item: SidebarLink }) {
  return (
    <NavLink
      end
      title={item.label}
      to={item.to}
      className={({ isActive }) => `group flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors md:justify-center lg:justify-start ${isActive ? "bg-primary/10 text-primary" : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"}`}
    >
      <MaterialIcon className="shrink-0 text-[20px]">{item.icon}</MaterialIcon>
      <span className="hidden truncate lg:block">{item.label}</span>
    </NavLink>
  );
}

export function DesktopSidebar({ variant }: { variant: SidebarVariant }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const links = variant === "artisan" ? artisanLinks : buyerLinks;
  const accountName = user?.full_name || user?.email || (variant === "artisan" ? "Lakshmi M." : "Boutique Curator");
  const accountRole = user?.role === "artisan" ? "Artisan account" : user?.role === "customer" ? "Buyer account" : (variant === "artisan" ? "Master Potter" : "Buyer account");
  const initials = accountName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || (variant === "artisan" ? "LM" : "BC");

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await logout();
    } catch {
      // The auth context clears local tokens even when the server cannot be reached.
    } finally {
      setIsSigningOut(false);
      setMenuOpen(false);
      navigate(routePaths.welcome, { replace: true });
    }
  };

  return (
    <aside className="fixed inset-y-0 left-0 z-[60] hidden w-20 flex-col border-r border-outline-variant/60 bg-surface md:flex lg:w-64">
      <div className="flex h-16 shrink-0 items-center justify-center gap-3 border-b border-outline-variant/40 px-4 lg:justify-start">
        <img src={craftbridgeLogo} alt="CraftBridge AI" className="h-9 w-9 shrink-0 rounded-lg object-cover" />
        <div className="hidden min-w-0 flex-col lg:flex">
          <span className="truncate text-sm font-bold text-on-surface">CraftBridge AI</span>
          <span className="truncate text-[11px] text-on-surface-variant">{variant === "artisan" ? "Artisan workspace" : "Craft marketplace"}</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-5 lg:px-3">
        <p className="mb-2 hidden px-3 text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant lg:block">
          {variant === "artisan" ? "Workspace" : "Marketplace"}
        </p>
        <nav aria-label={variant === "artisan" ? "Artisan workspace" : "Buyer workspace"} className="flex flex-col gap-1">
          {links.map((item) => <SidebarItem item={item} key={item.to} />)}
        </nav>
      </div>

      <div className="relative border-t border-outline-variant/40 p-2 lg:p-3">
        <div className="flex items-center justify-center gap-3 rounded-lg px-2 py-2 lg:justify-start">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-xs font-bold text-on-primary-fixed">
            {user ? initials : variant === "artisan" ? "LM" : "BC"}
          </div>
          <div className="hidden min-w-0 flex-col lg:flex">
            <span className="truncate text-sm font-semibold text-on-surface">{accountName}</span>
            <span className="truncate text-xs text-on-surface-variant">{accountRole}</span>
          </div>
          <button
            type="button"
            aria-label="Account options"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className="ml-auto hidden h-8 w-8 shrink-0 items-center justify-center rounded-md text-on-surface-variant transition hover:bg-surface-container hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:flex"
            onClick={(event) => { event.stopPropagation(); setMenuOpen((open) => !open); }}
          >
            <MaterialIcon className="text-[18px]">more_horiz</MaterialIcon>
          </button>
        </div>
        {menuOpen && <>
          <button type="button" aria-label="Close account options" className="fixed inset-0 z-[55] cursor-default" onClick={(event) => { event.stopPropagation(); setMenuOpen(false); }} />
          <div role="menu" aria-label="Account options" className="absolute bottom-full right-3 z-[70] mb-2 w-48 overflow-hidden rounded-xl border border-outline-variant/70 bg-surface p-1.5 shadow-xl">
            <button
              type="button"
              role="menuitem"
              disabled={isSigningOut}
              className="flex min-h-10 w-full items-center gap-2 rounded-lg px-3 text-left text-sm font-medium text-on-surface transition hover:bg-error-container hover:text-on-error-container disabled:cursor-wait disabled:opacity-60"
              onClick={(event) => { event.stopPropagation(); void handleSignOut(); }}
            >
              <MaterialIcon className="text-[18px]">logout</MaterialIcon>
              {isSigningOut ? "Signing out..." : "Sign out"}
            </button>
          </div>
        </>}
      </div>
    </aside>
  );
}
