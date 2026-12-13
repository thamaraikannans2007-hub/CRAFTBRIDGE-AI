import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import { RoleRoute } from "./components/auth/RoleRoute";

const WelcomePage = lazy(() => import("./pages/auth/WelcomePage"));
const VoiceAssistantPage = lazy(() => import("./pages/assistant/VoiceAssistantPage"));
const ArtisanHubPage = lazy(() => import("./pages/artisan/ArtisanHubPage"));
const ProductAnalysisPage = lazy(() => import("./pages/artisan/ProductAnalysisPage"));
const CreateProductPage = lazy(() => import("./pages/artisan/CreateProductPage"));
const StudioDashboardPage = lazy(() => import("./pages/artisan/StudioDashboardPage"));
const SmartCatalogPage = lazy(() => import("./pages/artisan/SmartCatalogPage"));
const WorkAvailabilityPage = lazy(() => import("./pages/artisan/WorkAvailabilityPage"));
const MarketplaceListingPage = lazy(() => import("./pages/artisan/MarketplaceListingPage"));
const SellEverywherePage = lazy(() => import("./pages/artisan/SellEverywherePage"));
const ProductDetailsPage = lazy(() => import("./pages/artisan/ProductDetailsPage"));
const VoiceProductPage = lazy(() => import("./pages/artisan/VoiceProductPage"));
const ProductReviewPage = lazy(() => import("./pages/artisan/ProductReviewPage"));
const MarketplacePublishPage = lazy(() => import("./pages/artisan/MarketplacePublishPage"));
const StockUpdatePage = lazy(() => import("./pages/artisan/StockUpdatePage"));
const ConversationPage = lazy(() => import("./pages/buyer/ConversationPage"));
const CustomRequestPage = lazy(() => import("./pages/buyer/CustomRequestPage"));
const ArtisanStoryPage = lazy(() => import("./pages/artisan/ArtisanStoryPage"));
const DiscoverPage = lazy(() => import("./pages/marketplace/DiscoverPage"));
const PublicProductPage = lazy(() => import("./pages/marketplace/PublicProductPage"));
const LeatherProductPage = lazy(() => import("./pages/marketplace/LeatherProductPage"));
const BuyerPurchasesPage = lazy(() => import("./pages/buyer/BuyerPurchasesPage"));
const ArtisanSalesPage = lazy(() => import("./pages/artisan/ArtisanSalesPage"));

function RouteLoading() {
  return (
    <div role="status" aria-label="Loading screen" className="flex min-h-screen w-full items-center justify-center bg-neutral">
      <div className="flex items-center gap-3 rounded-xl bg-surface px-5 py-4 text-sm font-medium text-on-surface shadow-sm">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
        Loading workspace
      </div>
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<RouteLoading />}>
        <Routes>
          <Route path="/" element={<WelcomePage />} />
          <Route path="/artisan/assistant" element={<RoleRoute role="artisan"><VoiceAssistantPage /></RoleRoute>} />
          <Route path="/buyer/assistant" element={<RoleRoute role="customer"><VoiceAssistantPage role="customer" /></RoleRoute>} />
          <Route path="/artisan/home" element={<RoleRoute role="artisan"><ArtisanHubPage /></RoleRoute>} />
          <Route path="/artisan/sales" element={<RoleRoute role="artisan"><ArtisanSalesPage /></RoleRoute>} />
          <Route path="/artisan/product-analysis" element={<RoleRoute role="artisan"><ProductAnalysisPage /></RoleRoute>} />
          <Route path="/artisan/products/new" element={<RoleRoute role="artisan"><CreateProductPage /></RoleRoute>} />
          <Route path="/artisan/dashboard" element={<RoleRoute role="artisan"><StudioDashboardPage /></RoleRoute>} />
          <Route path="/artisan/catalog" element={<RoleRoute role="artisan"><SmartCatalogPage /></RoleRoute>} />
          <Route path="/artisan/gigs" element={<RoleRoute role="artisan"><WorkAvailabilityPage /></RoleRoute>} />
          <Route path="/artisan/products/marketplace-listing" element={<RoleRoute role="artisan"><MarketplaceListingPage /></RoleRoute>} />
          <Route path="/artisan/sell-everywhere" element={<RoleRoute role="artisan"><SellEverywherePage /></RoleRoute>} />
          <Route path="/artisan/products/detail" element={<RoleRoute role="artisan"><ProductDetailsPage /></RoleRoute>} />
          <Route path="/buyer/conversations" element={<RoleRoute role="customer"><ConversationPage /></RoleRoute>} />
          <Route path="/artisan/products/voice" element={<RoleRoute role="artisan"><VoiceProductPage /></RoleRoute>} />
          <Route path="/artisan/products/review" element={<RoleRoute role="artisan"><ProductReviewPage /></RoleRoute>} />
          <Route path="/artisan/publish" element={<RoleRoute role="artisan"><MarketplacePublishPage /></RoleRoute>} />
          <Route path="/marketplace" element={<DiscoverPage />} />
          <Route path="/buyer/purchases" element={<RoleRoute role="customer"><BuyerPurchasesPage /></RoleRoute>} />
          <Route path="/marketplace/products/:productId" element={<PublicProductPage />} />
          <Route path="/artisan/stock" element={<RoleRoute role="artisan"><StockUpdatePage /></RoleRoute>} />
          <Route path="/buyer/request" element={<RoleRoute role="customer"><CustomRequestPage /></RoleRoute>} />
          <Route path="/artisan/story" element={<ArtisanStoryPage />} />
          <Route path="/marketplace/product" element={<LeatherProductPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  );
}
