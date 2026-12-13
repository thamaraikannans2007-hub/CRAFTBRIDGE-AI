import { StitchScreen } from "../../layouts/StitchScreen";
import { MaterialIcon } from "../../components/MaterialIcon";
import { ImageWithFallback } from "../../components/ImageWithFallback";
import { BottomNavigation } from "../../components/BottomNavigation";

export default function ProductReviewPage() {
  return (
    <StitchScreen id="artisan-product-review" bodyClassName="bg-surface text-on-surface font-body-md text-body-md flex flex-col min-h-[884px] antialiased selection:bg-secondary-container">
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
              <ImageWithFallback alt="Craftora" className="h-8 w-auto object-contain" src="https://lh3.googleusercontent.com/aida/ALJJyrDUqcjQNq6lV2BgpKO8edeFmpzm3VcvyfPF-LQAexs-KSZ9ZnlgFAVVtQ0bMfI0PK2qSYrS0H74ByK9SW_uXs3qSTUXPntDASuKTFKilm26pMi38jKDr8HwXxeu-g6xKx78dkhbf5ADf9JJoMhY7yM4odB5NeFJTESxnjp6RYiqt4wPBoqUrtzTTxUQVfEgFqQaCwJcG0ruX03EGe6Ik_jlc6CCvGrQc5frdfrdZgXIzalRh0A" />
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1 flex flex-col relative w-full pt-16 pb-28 px-margin-mobile bg-surface">
        <div className="flex flex-col w-full pb-10">
          {"\n"}
          <div className="flex items-center justify-between gap-space-sm mb-space-sm">
            {"\n"}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm shadow-sm">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[15px]" style={{"fontVariationSettings": "'FILL' 1"}}>
                {"auto_awesome"}
              </MaterialIcon>
              {"\n"}
              <span className="">
                {"AI Generated & Verified"}
              </span>
              {"\n"}
            </div>
            {"\n"}
            <span className="inline-flex items-center gap-1 text-on-surface-variant font-label-sm text-label-sm">
              {"\n"}
              <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse" />
              {"\n      Ready to List\n    "}
            </span>
            {"\n"}
          </div>
          {"\n"}
          <div className="flex flex-col mb-space-md">
            {"\n"}
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {"Craftora structured your voice & photo into a market-ready listing."}
            </p>
            {"\n"}
          </div>
          {"\n"}
          <div className="relative w-full rounded-2xl overflow-hidden bg-surface-container-low shadow-sm mb-space-md group">
            {"\n"}
            <ImageWithFallback alt="Traditional Terracotta Floral Water Pot" className="w-full aspect-square object-cover" src="https://lh3.googleusercontent.com/aida/AEtjO1WZNUTHVpBAGVxKRScHlUeCaeocNiZAlcGJ15LQZDr0w0y5NRbhFqQ8PU8ZNnenwUEXeaoXYcpnISnPr_ieZ2p3CXg1x_7uZgwHsrlW7TVdZwTaJInyApjLcX742-n83wKSAJteucp5khFHw-Ow9FOX0snW5lAeVr2AEmf8Y0V3Acc5A-kbwHvlhXwxMyiDp86x3eMN_ol5PFIQPD_Px_RnguocNhtHod6Psf_WQ5ghFLu3duXN8d_u" />
            {"\n"}
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
            {"\n"}
            <button aria-label="Inspect high resolution details" className="absolute bottom-3 right-3 min-h-[44px] px-3.5 py-1.5 rounded-full bg-surface-container-lowest/90 backdrop-blur-md text-on-surface shadow-md flex items-center gap-1.5 font-label-md text-label-md active:scale-95 transition-transform" type="button">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[18px] text-primary">
                {"zoom_in"}
              </MaterialIcon>
              {"\n"}
              <span className="">
                {"Inspect Details"}
              </span>
              {"\n"}
            </button>
            {"\n"}
            <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-surface-container-lowest/85 backdrop-blur-md text-on-surface font-label-sm text-label-sm shadow-sm flex items-center gap-1">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[14px] text-tertiary" style={{"fontVariationSettings": "'FILL' 1"}}>
                {"eco"}
              </MaterialIcon>
              {"\n"}
              <span className="">
                {"Natural Red Clay"}
              </span>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          <div className="flex flex-col mb-space-md">
            {"\n"}
            <span className="font-label-sm text-label-sm text-primary tracking-wide uppercase">
              {"Wheel Pottery • Hand Carved"}
            </span>
            {"\n"}
            <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface mt-0.5">
              {"\n      Traditional Terracotta Floral Water Pot\n    "}
            </h2>
            {"\n"}
          </div>
          {"\n"}
          <div className="rounded-2xl bg-secondary-container/50 p-space-md mb-space-md shadow-sm">
            {"\n"}
            <div className="flex items-center justify-between">
              {"\n"}
              <div className="flex flex-col">
                {"\n"}
                <span className="font-label-sm text-label-sm text-on-secondary-container">
                  {"Suggested Smart Price"}
                </span>
                {"\n"}
                <div className="flex items-baseline gap-1 mt-0.5">
                  {"\n"}
                  <span className="font-headline-xl-mobile text-headline-xl-mobile text-primary font-bold">
                    {"₹899"}
                  </span>
                  {"\n"}
                  <span className="font-body-sm text-body-sm text-on-surface-variant line-through">
                    {"₹1,150"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              <div className="flex flex-col items-end text-right">
                {"\n"}
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-tertiary text-on-tertiary font-label-sm text-label-sm font-bold">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[14px]">
                    {"trending_up"}
                  </MaterialIcon>
                  {"\n          42% Margin\n        "}
                </span>
                {"\n"}
                <span className="font-label-sm text-label-sm text-on-secondary-container mt-1">
                  {"Market: ₹850 – ₹950"}
                </span>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
            <div className="mt-space-sm pt-space-xs flex items-center gap-2 text-on-secondary-container font-body-sm text-body-sm">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[18px] text-tertiary">
                {"verified"}
              </MaterialIcon>
              {"\n"}
              <span className="">
                {"Calculated from 148 recent artisan sales in your region."}
              </span>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          <div className="rounded-2xl bg-surface-container-low p-space-md mb-space-md shadow-sm">
            {"\n"}
            <div className="flex items-center justify-between mb-space-sm">
              {"\n"}
              <h3 className="font-headline-sm text-headline-sm text-on-surface flex items-center gap-1.5">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[20px] text-primary">
                  {"fact_check"}
                </MaterialIcon>
                {"\n        Craft Specifications\n      "}
              </h3>
              {"\n"}
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                {"Auto-detected"}
              </span>
              {"\n"}
            </div>
            {"\n"}
            <div className="grid grid-cols-1 gap-2.5">
              {"\n"}
              <div className="flex items-start justify-between p-2.5 rounded-xl bg-surface-container-lowest">
                {"\n"}
                <span className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-1.5">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[18px] text-secondary">
                    {"category"}
                  </MaterialIcon>
                  {"\n          Category\n        "}
                </span>
                {"\n"}
                <span className="font-label-md text-label-md text-on-surface text-right">
                  {"Home & Kitchen / Natural Drinkware"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <div className="flex items-start justify-between p-2.5 rounded-xl bg-surface-container-lowest">
                {"\n"}
                <span className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-1.5">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[18px] text-secondary">
                    {"terrain"}
                  </MaterialIcon>
                  {"\n          Material\n        "}
                </span>
                {"\n"}
                <span className="font-label-md text-label-md text-on-surface text-right">
                  {"100% Earthen Terracotta Clay"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <div className="flex items-start justify-between p-2.5 rounded-xl bg-surface-container-lowest">
                {"\n"}
                <span className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-1.5">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[18px] text-secondary">
                    {"brush"}
                  </MaterialIcon>
                  {"\n          Craft Technique\n        "}
                </span>
                {"\n"}
                <span className="font-label-md text-label-md text-on-surface text-right">
                  {"Wheel pottery & relief carving"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <div className="flex items-start justify-between p-2.5 rounded-xl bg-surface-container-lowest">
                {"\n"}
                <span className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-1.5">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[18px] text-secondary">
                    {"hourglass_top"}
                  </MaterialIcon>
                  {"\n          Craft Time\n        "}
                </span>
                {"\n"}
                <span className="font-label-md text-label-md text-on-surface text-right">
                  {"3 Days curing & wood kiln"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <div className="flex items-start justify-between p-2.5 rounded-xl bg-surface-container-lowest">
                {"\n"}
                <span className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-1.5">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[18px] text-secondary">
                    {"scale"}
                  </MaterialIcon>
                  {"\n          Weight & Capacity\n        "}
                </span>
                {"\n"}
                <span className="font-label-md text-label-md text-on-surface text-right">
                  {"2.2 kg • 3.5 Liters"}
                </span>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          <div className="rounded-2xl bg-surface-container-low p-space-md mb-space-md shadow-sm">
            {"\n"}
            <div className="flex items-center justify-between mb-space-xs">
              {"\n"}
              <div className="flex items-center gap-1.5">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[20px] text-primary">
                  {"auto_awesome"}
                </MaterialIcon>
                {"\n"}
                <h3 className="font-headline-sm text-headline-sm text-on-surface">
                  {"Story & Description"}
                </h3>
                {"\n"}
              </div>
              {"\n"}
              <button aria-label="Listen to voice narration" className="min-h-[44px] px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant flex items-center gap-1 font-label-sm text-label-sm active:scale-95 transition-transform" id="audioPreviewBtn" type="button">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[16px] text-primary" id="audioIcon">
                  {"volume_up"}
                </MaterialIcon>
                {"\n"}
                <span id="audioText" className="">
                  {"Read Aloud"}
                </span>
                {"\n"}
              </button>
              {"\n"}
            </div>
            {"\n"}
            <div className="p-3.5 rounded-xl bg-surface-container-lowest text-on-surface font-body-md text-body-md leading-relaxed">
              {"\n      Handcrafted with love by artisan Lakshmi using generational wheel-pottery methods. Pure earthen terracotta naturally cools water while adding healthy earth minerals. Adorned with delicate hand-carved floral vine motifs.\n    "}
            </div>
            {"\n"}
            <div className="flex flex-wrap gap-1.5 mt-space-sm">
              {"\n"}
              <span className="px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm">
                {"#Handmade"}
              </span>
              {"\n"}
              <span className="px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm">
                {"#Pottery"}
              </span>
              {"\n"}
              <span className="px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm">
                {"#EcoFriendly"}
              </span>
              {"\n"}
              <span className="px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm">
                {"#TraditionalCraft"}
              </span>
              {"\n"}
              <span className="px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm">
                {"#CoolingClay"}
              </span>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          <div className="hidden mb-space-md p-3.5 rounded-2xl bg-primary-fixed text-on-primary-fixed flex items-center gap-3 animate-pulse" id="voiceFeedbackBanner">
            {"\n"}
            <MaterialIcon className="material-symbols-outlined text-[22px] text-primary">
              {"mic"}
            </MaterialIcon>
            {"\n"}
            <div className="flex-1">
              {"\n"}
              <p className="font-label-md text-label-md font-bold">
                {"Listening for revisions..."}
              </p>
              {"\n"}
              <p className="font-body-sm text-body-sm text-on-primary-fixed-variant">
                {"Say: “Change price to ₹949” or “Add gift packaging”"}
              </p>
              {"\n"}
            </div>
            {"\n"}
            <button className="min-h-[44px] min-w-[44px] flex items-center justify-center text-on-primary-fixed-variant" id="voiceCancelBtn" type="button">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[20px]">
                {"close"}
              </MaterialIcon>
              {"\n"}
            </button>
            {"\n"}
          </div>
          {"\n"}
          <div className="grid grid-cols-2 gap-space-sm mb-space-md">
            {"\n"}
            <button className="min-h-[52px] px-space-sm rounded-xl bg-primary-container text-on-primary font-label-lg text-label-lg flex items-center justify-center gap-2 shadow-sm active:scale-95 transition-transform" id="voiceEditBtn" type="button">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[22px]">
                {"mic"}
              </MaterialIcon>
              {"\n"}
              <span className="">
                {"Edit with Voice"}
              </span>
              {"\n"}
            </button>
            {"\n"}
            <button className="min-h-[52px] px-space-sm rounded-xl bg-surface-container-high text-on-surface font-label-lg text-label-lg flex items-center justify-center gap-2 active:scale-95 transition-transform" type="button">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[20px] text-secondary">
                {"edit"}
              </MaterialIcon>
              {"\n"}
              <span className="">
                {"Manual Edit"}
              </span>
              {"\n"}
            </button>
            {"\n"}
          </div>
          {"\n"}
          <button className="w-full min-h-[54px] rounded-xl bg-primary text-on-primary font-label-lg text-label-lg flex items-center justify-center gap-2 shadow-md active:scale-98 transition-transform" type="button">
            {"\n"}
            <span className="">
              {"Publish & Sell Everywhere"}
            </span>
            {"\n"}
            <MaterialIcon className="material-symbols-outlined text-[20px]">
              {"arrow_forward"}
            </MaterialIcon>
            {"\n"}
          </button>
          {"\n"}
        </div>
        {"\n"}
      </main>
      <BottomNavigation variant="artisan" active="products" />
      {"\n\n"}
    </StitchScreen>
  );
}


