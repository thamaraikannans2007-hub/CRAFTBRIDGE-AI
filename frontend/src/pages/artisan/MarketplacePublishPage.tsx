import { StitchScreen } from "../../layouts/StitchScreen";
import { MaterialIcon } from "../../components/MaterialIcon";
import { ImageWithFallback } from "../../components/ImageWithFallback";
import { BottomNavigation } from "../../components/BottomNavigation";
import { AccountMenu } from "../../components/AccountMenu";

export default function MarketplacePublishPage() {
  return (
    <StitchScreen id="marketplace-publish" bodyClassName="bg-surface text-on-surface font-body-md text-body-md flex flex-col min-h-[884px] antialiased selection:bg-secondary-container">
      <header className="fixed top-0 w-full z-50 pt-safe bg-surface/85 backdrop-blur-xl shadow-[0_2px_8px_rgba(44,24,16,0.04)]">
        <div className="h-16 px-margin-mobile flex items-center justify-between">
          <div className="flex items-center gap-space-sm">
            <ImageWithFallback alt="Craftora" className="h-8 w-auto object-contain" src="https://lh3.googleusercontent.com/aida/ALJJyrDUqcjQNq6lV2BgpKO8edeFmpzm3VcvyfPF-LQAexs-KSZ9ZnlgFAVVtQ0bMfI0PK2qSYrS0H74ByK9SW_uXs3qSTUXPntDASuKTFKilm26pMi38jKDr8HwXxeu-g6xKx78dkhbf5ADf9JJoMhY7yM4odB5NeFJTESxnjp6RYiqt4wPBoqUrtzTTxUQVfEgFqQaCwJcG0ruX03EGe6Ik_jlc6CCvGrQc5frdfrdZgXIzalRh0A" />
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm text-primary tracking-wider uppercase leading-none">
                {"Craftora"}
              </span>
              <h1 className="font-headline-sm text-headline-sm text-on-surface leading-tight">
                {"Artisan Products"}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-space-sm">
            <button aria-label="Switch role or view notifications" className="min-h-[44px] min-w-[44px] flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors" type="button">
              <MaterialIcon className="material-symbols-outlined text-[24px]">
                {"swap_horiz"}
              </MaterialIcon>
            </button>
            <div className="flex items-center gap-space-xs pl-space-xs">
              <AccountMenu roleHint="artisan" />
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1 flex flex-col relative w-full pt-16 pb-28 px-margin-mobile bg-surface">
        <div className="flex flex-col w-full space-y-space-md">
          {"\n"}
          {"\n"}
          <div className="bg-surface-container-low p-space-md rounded-xl shadow-sm flex flex-col space-y-space-sm relative overflow-hidden">
            {"\n"}
            <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-primary/5 rounded-full pointer-events-none" />
            {"\n"}
            <div className="flex items-center justify-between">
              {"\n"}
              <div className="flex items-center gap-space-xs">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-primary text-[20px]">
                  {"hub"}
                </MaterialIcon>
                {"\n"}
                <span className="font-label-sm text-label-sm text-primary uppercase tracking-wider">
                  {"Universal Syndication"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-tertiary-container/20 text-tertiary font-label-sm text-label-sm font-bold">
                {"\n"}
                <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse" />
                {"\n        AI Sync Active\n      "}
              </span>
              {"\n"}
            </div>
            {"\n"}
            <div>
              {"\n"}
              <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface leading-tight">
                {"Where do you want to sell?"}
              </h2>
              {"\n"}
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                {"One Universal Catalog → Instant Multi-Market Listings"}
              </p>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="bg-surface-container rounded-lg p-space-sm flex items-center justify-between text-center mt-space-xs">
              {"\n"}
              <div className="flex flex-col items-center flex-1">
                {"\n"}
                <span className="text-[18px]">
                  {"📸 🎙️"}
                </span>
                {"\n"}
                <span className="font-label-sm text-label-sm text-on-surface-variant mt-0.5">
                  {"Capture"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[16px] text-outline">
                {"arrow_forward"}
              </MaterialIcon>
              {"\n"}
              <div className="flex flex-col items-center flex-1">
                {"\n"}
                <span className="text-[18px]">
                  {"🤖"}
                </span>
                {"\n"}
                <span className="font-label-sm text-label-sm text-primary font-bold mt-0.5">
                  {"AI Engine"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[16px] text-outline">
                {"arrow_forward"}
              </MaterialIcon>
              {"\n"}
              <div className="flex flex-col items-center flex-1">
                {"\n"}
                <span className="text-[18px]">
                  {"🌐"}
                </span>
                {"\n"}
                <span className="font-label-sm text-label-sm text-tertiary font-bold mt-0.5">
                  {"3 Markets"}
                </span>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="bg-surface-container rounded-xl p-space-sm flex items-center gap-space-sm shadow-sm">
            {"\n"}
            <ImageWithFallback className="w-16 h-16 rounded-lg object-cover shadow-sm flex-shrink-0" data-alt="A meticulously handcrafted traditional Indian terracotta water pot with ornate carved floral and geometric relief motifs resting on a rustic wooden artisan workbench, warm natural studio light highlighting kiln-fired earthy clay textures and craft patina." src="https://lh3.googleusercontent.com/aida/ALJJyrBnxOzNL_w7xzg8q02T4-o9oGItomtTNfw98M0ZuThEK_NwdxbNo7tvoijpxN8jN3O2GXFgxHdyg5uqGKwVo6I23-bokXoZj6GJB_Z1O2keJK9ehvAOh5IKN6VpbPcMTDd1RG6aCHXRwqzsOE9iOWiPD9vaA6G_zkImeIWQsu-ct1atZslY9IDqRKBtkHdY_eOxm2EpXB8m8Nz85veFjvOxA2HBT-PaqNNi1GlMsfGZm3ktzmU" />
            {"\n"}
            <div className="flex-1 min-w-0">
              {"\n"}
              <div className="flex items-center gap-1.5">
                {"\n"}
                <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary font-label-sm text-label-sm font-bold">
                  {"Matka Craft"}
                </span>
                {"\n"}
                <span className="font-label-sm text-label-sm text-outline">
                  {"SKU #CB-8841"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <h3 className="font-headline-sm text-headline-sm text-on-surface truncate mt-0.5">
                {"Handcarved Floral Clay Water Pot (3.5L)"}
              </h3>
              {"\n"}
              <p className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-1">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[14px] text-tertiary">
                  {"record_voice_over"}
                </MaterialIcon>
                {"\n"}
                <span className="">
                  {"Voice notes transcribed in Hindi & English"}
                </span>
                {"\n"}
              </p>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm space-y-space-sm relative transition-all">
            {"\n"}
            <div className="flex items-start justify-between gap-space-sm">
              {"\n"}
              <div className="flex items-center gap-space-xs">
                {"\n"}
                <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[20px]">
                    {"storefront"}
                  </MaterialIcon>
                  {"\n"}
                </div>
                {"\n"}
                <div>
                  {"\n"}
                  <h4 className="font-headline-sm text-headline-sm text-on-surface leading-snug">
                    {"Craftora Marketplace"}
                  </h4>
                  {"\n"}
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    {"Global Conscious Network • Direct Buyer"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-tertiary/10 text-tertiary font-label-sm text-label-sm font-bold flex-shrink-0">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[14px]">
                  {"check_circle"}
                </MaterialIcon>
                {"\n        Ready to Publish\n      "}
              </span>
              {"\n"}
            </div>
            {"\n"}
            <div className="bg-surface-container-low rounded-lg p-space-sm space-y-1.5">
              {"\n"}
              <div className="flex items-center justify-between">
                {"\n"}
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  {"Artisan Platform Fee"}
                </span>
                {"\n"}
                <span className="font-label-lg text-label-lg text-tertiary font-bold">
                  {"0% Commission"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <div className="flex items-center justify-between">
                {"\n"}
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  {"Market Target"}
                </span>
                {"\n"}
                <span className="font-label-md text-label-md text-on-surface">
                  {"Direct Conscious Buyers & B2B Bulk"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <div className="flex items-center justify-between">
                {"\n"}
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  {"Pricing Suggested"}
                </span>
                {"\n"}
                <span className="font-label-lg text-label-lg text-primary font-bold">
                  {"₹1,450 ($17.50 USD)"}
                </span>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
            <div className="flex items-center justify-between pt-space-xs">
              {"\n"}
              <span className="font-label-sm text-label-sm text-outline flex items-center gap-1">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[14px]">
                  {"verified"}
                </MaterialIcon>
                {"\n        Verified Master Artisan Tier\n      "}
              </span>
              {"\n"}
              <button className="px-4 py-2 bg-primary text-on-primary rounded-lg font-label-md text-label-md active:scale-95 transition-transform flex items-center gap-1" type="button">
                {"\n"}
                <span className="">
                  {"Publish Now"}
                </span>
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[16px]">
                  {"arrow_forward"}
                </MaterialIcon>
                {"\n"}
              </button>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm space-y-space-sm relative">
            {"\n"}
            <div className="flex items-start justify-between gap-space-sm">
              {"\n"}
              <div className="flex items-center gap-space-xs">
                {"\n"}
                <div className="w-9 h-9 rounded-lg bg-secondary-container text-on-secondary-container flex items-center justify-center font-bold font-headline-sm text-headline-sm">
                  {"\n          a\n        "}
                </div>
                {"\n"}
                <div>
                  {"\n"}
                  <h4 className="font-headline-sm text-headline-sm text-on-surface leading-snug">
                    {"Amazon India & Global"}
                  </h4>
                  {"\n"}
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm">
                    {"\n            Marketplace Integration Preview\n          "}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-secondary-container/60 text-secondary font-label-sm text-label-sm font-bold flex-shrink-0">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[14px]">
                  {"auto_awesome"}
                </MaterialIcon>
                {"\n        Preview Ready\n      "}
              </span>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="bg-surface-container-low rounded-lg p-space-sm space-y-space-xs">
              {"\n"}
              <div className="flex items-center justify-between">
                {"\n"}
                <span className="font-label-sm text-label-sm text-primary font-bold flex items-center gap-1">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[13px]">
                    {"bolt"}
                  </MaterialIcon>
                  {"\n          AI Amazon SEO Title\n        "}
                </span>
                {"\n"}
                <span className="font-label-sm text-label-sm text-outline">
                  {"98/100 Score"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <p className="font-body-md text-body-md text-on-surface font-semibold leading-snug">
                {"\n        Handmade Indian Terracotta Water Pot (3.5L) Natural Cooler • Traditional Handcrafted Earthen Matka with Relief Etching\n      "}
              </p>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="space-y-1.5 pl-1">
              {"\n"}
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                {"Auto-Generated Bullet Points"}
              </span>
              {"\n"}
              <div className="flex items-start gap-2 text-on-surface">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-tertiary text-[16px] mt-0.5 flex-shrink-0">
                  {"check"}
                </MaterialIcon>
                {"\n"}
                <span className="font-body-sm text-body-sm">
                  {"Handcrafted by rural heritage artisans using sustainably mined clay"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <div className="flex items-start gap-2 text-on-surface">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-tertiary text-[16px] mt-0.5 flex-shrink-0">
                  {"check"}
                </MaterialIcon>
                {"\n"}
                <span className="font-body-sm text-body-sm">
                  {"Natural evaporative cooling keeps water chilled without electricity"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <div className="flex items-start gap-2 text-on-surface">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-tertiary text-[16px] mt-0.5 flex-shrink-0">
                  {"check"}
                </MaterialIcon>
                {"\n"}
                <span className="font-body-sm text-body-sm">
                  {"100% eco-friendly, lead-free, non-toxic, alkali balancing vessel"}
                </span>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
            <div className="flex items-center justify-between pt-1">
              {"\n"}
              <span className="font-label-sm text-label-sm text-outline">
                {"FBA Ready • Standard Dimensions Attached"}
              </span>
              {"\n"}
              <button className="font-label-md text-label-md text-primary hover:underline flex items-center gap-0.5" type="button">
                {"\n"}
                <span className="">
                  {"Edit Meta"}
                </span>
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[14px]">
                  {"tune"}
                </MaterialIcon>
                {"\n"}
              </button>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm space-y-space-sm relative">
            {"\n"}
            <div className="flex items-start justify-between gap-space-sm">
              {"\n"}
              <div className="flex items-center gap-space-xs">
                {"\n"}
                <div className="w-9 h-9 rounded-lg bg-primary-fixed text-primary flex items-center justify-center font-bold font-headline-sm text-headline-sm">
                  {"\n          f\n        "}
                </div>
                {"\n"}
                <div>
                  {"\n"}
                  <h4 className="font-headline-sm text-headline-sm text-on-surface leading-snug">
                    {"Flipkart Samarth"}
                  </h4>
                  {"\n"}
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm">
                    {"\n            Marketplace Integration Preview\n          "}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-secondary-container/60 text-secondary font-label-sm text-label-sm font-bold flex-shrink-0">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[14px]">
                  {"auto_awesome"}
                </MaterialIcon>
                {"\n        Preview Ready\n      "}
              </span>
              {"\n"}
            </div>
            {"\n"}
            <div className="bg-surface-container-low rounded-lg p-space-sm space-y-space-xs">
              {"\n"}
              <div className="flex items-center justify-between">
                {"\n"}
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  {"Categorization"}
                </span>
                {"\n"}
                <span className="font-label-sm text-label-sm text-tertiary font-bold px-2 py-0.5 rounded bg-tertiary-container/20">
                  {"\n          Flipkart Samarth Artisans Hub\n        "}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <div className="grid grid-cols-2 gap-space-xs pt-1">
                {"\n"}
                <div className="bg-surface-container-lowest p-2 rounded">
                  {"\n"}
                  <span className="font-label-sm text-label-sm text-outline block">
                    {"Box Dimensions"}
                  </span>
                  {"\n"}
                  <span className="font-body-sm text-body-sm text-on-surface font-semibold">
                    {"28 x 28 x 34 cm"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <div className="bg-surface-container-lowest p-2 rounded">
                  {"\n"}
                  <span className="font-label-sm text-label-sm text-outline block">
                    {"Packed Weight"}
                  </span>
                  {"\n"}
                  <span className="font-body-sm text-body-sm text-on-surface font-semibold">
                    {"2.4 kg (Cushioned)"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              <div className="flex items-center justify-between pt-1">
                {"\n"}
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  {"HSN / GST Rate"}
                </span>
                {"\n"}
                <span className="font-label-md text-label-md text-on-surface">
                  {"69120010 (5% Clay Craft)"}
                </span>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
            <div className="flex items-center justify-between pt-1">
              {"\n"}
              <span className="font-label-sm text-label-sm text-outline">
                {"Pre-verified artisan zero-deposit pass"}
              </span>
              {"\n"}
              <button className="font-label-md text-label-md text-primary hover:underline flex items-center gap-0.5" type="button">
                {"\n"}
                <span className="">
                  {"Review Tags"}
                </span>
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[14px]">
                  {"sell"}
                </MaterialIcon>
                {"\n"}
              </button>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="bg-tertiary/10 rounded-xl p-space-sm flex items-center gap-space-sm">
            {"\n"}
            <div className="w-10 h-10 rounded-full bg-tertiary text-on-tertiary flex items-center justify-center flex-shrink-0">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[20px]">
                {"graphic_eq"}
              </MaterialIcon>
              {"\n"}
            </div>
            {"\n"}
            <div className="flex-1 min-w-0">
              {"\n"}
              <span className="font-label-sm text-label-sm text-tertiary font-bold block">
                {"One-Touch Voice Synthesis"}
              </span>
              {"\n"}
              <p className="font-body-sm text-body-sm text-on-surface truncate">
                {"\n        \"3.5 litre mitti ka matka, natural thanda paani...\"\n      "}
              </p>
              {"\n"}
            </div>
            {"\n"}
            <button className="min-h-[44px] min-w-[44px] flex items-center justify-center text-tertiary active:scale-95" type="button">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[20px]">
                {"play_circle"}
              </MaterialIcon>
              {"\n"}
            </button>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="bg-surface-container-high rounded-xl p-space-md space-y-space-sm shadow-md">
            {"\n"}
            <div className="flex items-center gap-2">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-tertiary text-[20px]">
                {"sync"}
              </MaterialIcon>
              {"\n"}
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                {"\n        All 3 listings synced from your single voice description.\n      "}
              </p>
              {"\n"}
            </div>
            {"\n"}
            <button className="w-full min-h-[52px] bg-primary text-on-primary rounded-xl font-label-lg text-label-lg flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all" id="publishAllBtn" type="button">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[22px]">
                {"rocket_launch"}
              </MaterialIcon>
              {"\n"}
              <span className="">
                {"Confirm & Publish All Listings"}
              </span>
              {"\n"}
            </button>
            {"\n"}
            <p className="font-label-sm text-label-sm text-center text-outline">
              {"\n      You can pause or edit inventory per channel at any time.\n    "}
            </p>
            {"\n"}
          </div>
          {"\n"}
        </div>
        {"\n"}
      </main>
      <BottomNavigation variant="artisan" active="products" />
      {"\n\n"}
    </StitchScreen>
  );
}


