export const routePaths = {
  welcome: "/",
  assistant: "/artisan/assistant",
  buyerAssistant: "/buyer/assistant",
  artisanHub: "/artisan/home",
  productAnalysis: "/artisan/product-analysis",
  createProduct: "/artisan/products/new",
  studioDashboard: "/artisan/dashboard",
  smartCatalog: "/artisan/catalog",
  workAvailability: "/artisan/gigs",
  marketplaceListing: "/artisan/products/marketplace-listing",
  sellEverywhere: "/artisan/sell-everywhere",
  productDetails: "/artisan/products/detail",
  conversations: "/buyer/conversations",
  voiceProduct: "/artisan/products/voice",
  productReview: "/artisan/products/review",
  publish: "/artisan/publish",
  discover: "/marketplace",
  stockUpdate: "/artisan/stock",
  customRequest: "/buyer/request",
  artisanStory: "/artisan/story",
  productPage: "/marketplace/product",
  buyerPurchases: "/buyer/purchases",
  artisanSales: "/artisan/sales",
} as const;

export type RouteKey = keyof typeof routePaths;

const dataPathRoutes: Record<string, RouteKey> = {
  "marketplace-discover": "discover",
  "language-onboarding": "welcome",
  "artisan-studio": "artisanHub",
  "voice-ai-assistant": "assistant",
  "artisan-profile": "artisanStory",
  "craft-stories": "artisanStory",
  "conversations-orders": "conversations",
  "artisan-hub": "artisanHub",
  "artisan-products": "smartCatalog",
  "add-product": "voiceProduct",
  "artisan-business": "studioDashboard",
  "ai-assistant": "assistant",
  home: "artisanHub",
  products: "smartCatalog",
  "voice-studio": "createProduct",
  business: "sellEverywhere",
  "ai-sahayak": "assistant",
};

export function routeForDataPath(dataPath: string): string | undefined {
  const route = dataPathRoutes[dataPath];
  return route ? routePaths[route] : undefined;
}

const actionRoutes: Array<[RegExp, RouteKey]> = [
  [/^(discover|marketplace|browse crafts|see 140\+|all crafts)$/, "discover"],
  [/^(studio|artisan studio|artisan home|open artisan home dashboard|continue as artisan|i'?m an artisan)$/, "artisanHub"],
  [/^(stories|view craft story|view artisan story|view artisan story & workshop|artisan profile|view profile)$/, "artisanStory"],
  [/^(orders|conversations|view orders|inquire|request bulk quote & samples)$/, "conversations"],
  [/^(home|artisan hub|dashboard|go to home)$/, "artisanHub"],
  [/^(products|my products|return to smart catalog|back to smart catalog)$/, "smartCatalog"],
  [/^(add product|add product photo \+ voice|create product|create product with ai)$/, "createProduct"],
  [/^(voice catalog|voice studio|voice and camera craft cataloging)$/, "voiceProduct"],
  [/^(update stock|stock update|confirm stock update)$/, "stockUpdate"],
  [/^(ask ai|ask using voice|ask voice ai|ai sahayak|sahayak|voice assistant|faq & voice ai)$/, "assistant"],
  [/^(view generated catalog|continue to catalog)$/, "smartCatalog"],
  [/^(continue to sell everywhere|sell everywhere|publish product|publish listing to flipkart)$/, "sellEverywhere"],
  [/^(publish & sell everywhere|publish now|confirm & publish all listings)$/, "publish"],
  [/^(view piece|view product|traditional terracotta water pot|traditional leather slippers|handcrafted leather mojari slippers)$/, "productPage"],
  [/^(post b2b requirement|post a buyer requirement|submit custom request|find suitable artisans|custom bulk order)$/, "customRequest"],
  [/^(edit details|review product|manual edit|edit with voice|speak edit)$/, "productReview"],
  [/^(sell on marketplace|preview amazon listing|preview flipkart listing)$/, "marketplaceListing"],
  [/^(analyze product|generate with ai|generate catalog|generate with ai \(catalog, tags & price\))$/, "productAnalysis"],
  [/^(create account|login|continue as buyer|i'?m a buyer)$/, "discover"],
  [/^(flex work|find gigs|find gigs now & go live)$/, "workAvailability"],
  [/^(view gig details|assignment brief)$/, "workAvailability"],
];

export function routeForAction(label: string): string | undefined {
  const normalized = label
    .toLowerCase()
    .replace(/[\u00a0\s]+/g, " ")
    .trim();
  const match = actionRoutes.find(([pattern]) => pattern.test(normalized));
  return match ? routePaths[match[1]] : undefined;
}
