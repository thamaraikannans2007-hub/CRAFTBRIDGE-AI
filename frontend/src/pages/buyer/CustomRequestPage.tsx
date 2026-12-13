import { useState } from "react";
import { StitchScreen } from "../../layouts/StitchScreen";
import { MaterialIcon } from "../../components/MaterialIcon";
import { ImageWithFallback } from "../../components/ImageWithFallback";

export default function CustomRequestPage() {
  const [quantity, setQuantity] = useState(200);
  const [budgetTier, setBudgetTier] = useState<"standard" | "master">("standard");
  const [minimumRate, maximumRate] = budgetTier === "standard" ? [200, 300] : [350, 450];

  return (
    <StitchScreen id="buyer-custom-request" bodyClassName="bg-surface font-body-md text-body-md text-on-surface flex flex-col min-h-[884px] selection:bg-secondary-container">
      <header className="fixed top-0 inset-x-0 z-50 bg-surface/80 backdrop-blur-xl pt-safe shadow-[0_1px_8px_rgba(44,24,16,0.04)]">
        <div className="h-16 px-margin-mobile flex items-center justify-between gap-space-sm">
          <div className="flex items-center gap-space-xs min-w-0 flex-1">
            <button aria-label="Go Back" className="w-11 h-11 -ml-space-xs flex items-center justify-center rounded-full text-on-surface hover:bg-surface-container active:scale-95 transition-all" type="button">
              <MaterialIcon className="material-symbols-outlined text-[24px]">
                {"arrow_back"}
              </MaterialIcon>
            </button>
            <ImageWithFallback alt="Craftora brand logo" className="h-7 w-auto object-contain shrink-0" src="https://lh3.googleusercontent.com/aida/ALJJyrDUqcjQNq6lV2BgpKO8edeFmpzm3VcvyfPF-LQAexs-KSZ9ZnlgFAVVtQ0bMfI0PK2qSYrS0H74ByK9SW_uXs3qSTUXPntDASuKTFKilm26pMi38jKDr8HwXxeu-g6xKx78dkhbf5ADf9JJoMhY7yM4odB5NeFJTESxnjp6RYiqt4wPBoqUrtzTTxUQVfEgFqQaCwJcG0ruX03EGe6Ik_jlc6CCvGrQc5frdfrdZgXIzalRh0A" />
            <h1 className="font-headline-sm text-headline-sm text-on-surface font-bold truncate ml-space-xs">
              {"Submit Custom Request"}
            </h1>
          </div>
          <div className="flex items-center gap-space-xs shrink-0">
            <button aria-label="Share" className="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container active:scale-95 transition-all" type="button">
              <MaterialIcon className="material-symbols-outlined text-[22px]">
                {"share"}
              </MaterialIcon>
            </button>
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
              <MaterialIcon className="material-symbols-outlined text-on-primary text-[18px]">
                {"person"}
              </MaterialIcon>
            </div>
          </div>
        </div>
      </header>
      <main className="flex flex-col relative w-full pt-16 pb-safe bg-surface min-h-[884px]" data-stitch-vh="min-h-[884px]===min-h-screen">
        <div className="flex flex-col w-full">
          {"\n"}
          <div className="desktop-request-content px-margin-mobile pt-space-md pb-space-2xl space-y-space-lg max-w-xl mx-auto w-full">
            {"\n"}
            {"\n"}
            <div className="flex items-center justify-between">
              {"\n"}
              <button className="inline-flex items-center gap-space-xs font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors py-1" type="button">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[18px]">
                  {"arrow_back"}
                </MaterialIcon>
                {"\n"}
                <span className="">
                  {"Back to Requests / Discover"}
                </span>
                {"\n"}
              </button>
              {"\n"}
              <span className="px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm tracking-wide">
                {"\n        Step 1 of 2\n      "}
              </span>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="desktop-request-intro relative overflow-hidden rounded-xl bg-surface-container-low p-card-padding shadow-[0_4px_16px_rgba(44,24,16,0.06)]">
              {"\n"}
              <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-primary/5 blur-2xl pointer-events-none" />
              {"\n"}
              <div className="desktop-request-intro-layout flex flex-col gap-space-sm relative">
                {"\n"}
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary/10 text-tertiary w-fit">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[16px] text-tertiary">
                    {"auto_awesome"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="font-label-sm text-label-sm">
                    {"Craftora B2B Matching Engine"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface font-extrabold tracking-tight">
                  {"\n          Looking for something specific?\n        "}
                </h2>
                {"\n"}
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  {"\n          Post your custom or bulk requirement. Our AI matches you directly with verified rural artisan clusters who have the exact skills, materials, and workshop capacity.\n        "}
                </p>
                {"\n"}
                {"\n"}
                <div className="desktop-request-match mt-space-xs flex items-center gap-space-sm p-2.5 rounded-lg bg-surface-container-lowest shadow-sm">
                  {"\n"}
                  <ImageWithFallback className="w-10 h-10 rounded-md object-cover shrink-0" data-alt="Close up photograph of a rustic, intricately carved earthen terracotta oil lamp diya with natural warm clay texture on handcrafted jute fabric with warm golden festival candlelight" src="https://lh3.googleusercontent.com/aida/ALJJyrAiJOsbsV0zfO4iYTilgYLnF1OX_TEthn1_ol5EG217fZkhzPcbpVo1-1k9qVBhzY3ooSdqrNsoalO3dQY9mBJqy_lDLjhHDQMErjv6PF81cWe-60G-sx06kcFexsU7iXHqX-m7SDT8hmC8SNCK6rmkBZfu38J8G63YKgAeUZXa8bGp9Oziqlq2RnzTAvFVXa2weet_UUcWMjtzqNCJJjtF5uSyKjc_i4AKv2gjyrVmF6d6nkk" />
                  {"\n"}
                  <div className="min-w-0 flex-1">
                    {"\n"}
                    <p className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      {"Preliminary Cluster Signal"}
                    </p>
                    {"\n"}
                    <p className="font-label-md text-label-md text-tertiary font-semibold truncate flex items-center gap-1">
                      {"\n"}
                      <MaterialIcon className="material-symbols-outlined text-[16px]">
                        {"verified"}
                      </MaterialIcon>
                      {"\n              High match potential with Ramanagara Pottery Guild\n            "}
                    </p>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <form className="desktop-request-form space-y-space-md" id="buyer-req-form">
              {"\n"}
              {"\n"}
              <div className="p-card-padding rounded-xl bg-surface-container-lowest shadow-[0_2px_8px_rgba(44,24,16,0.04)] space-y-space-xs">
                {"\n"}
                <div className="flex items-center justify-between">
                  {"\n"}
                  <label className="font-label-lg text-label-lg text-on-surface flex items-center gap-1.5" htmlFor="product-name">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[18px] text-primary">
                      {"interests"}
                    </MaterialIcon>
                    {"\n            Product Required\n          "}
                  </label>
                  {"\n"}
                  <span className="font-label-sm text-label-sm text-primary font-semibold">
                    {"Required"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <div className="relative flex items-center">
                  {"\n"}
                  <input className="w-full h-[52px] px-4 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md focus:bg-surface-container-lowest focus:outline-none focus:shadow-[0_0_0_2px_#9f3c16] transition-all pr-12" id="product-name" type="text" defaultValue="Handmade Clay Lamps" required />
                  {"\n"}
                  <button aria-label="Voice input for product description" className="absolute right-2 w-9 h-9 rounded-lg bg-primary-fixed flex items-center justify-center text-on-primary-fixed active:scale-90 transition-transform" type="button">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[20px]">
                      {"mic"}
                    </MaterialIcon>
                    {"\n"}
                  </button>
                  {"\n"}
                </div>
                {"\n"}
                <div className="flex items-center gap-2 pt-1">
                  {"\n"}
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[14px]">
                      {"category"}
                    </MaterialIcon>
                    {"\n            Category: Earthenware & Terracotta\n          "}
                  </span>
                  {"\n"}
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm">
                    {"\n            GI Certified\n          "}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="p-card-padding rounded-xl bg-surface-container-lowest shadow-[0_2px_8px_rgba(44,24,16,0.04)] space-y-space-xs">
                {"\n"}
                <div className="flex items-center justify-between">
                  {"\n"}
                  <label className="font-label-lg text-label-lg text-on-surface flex items-center gap-1.5" htmlFor="quantity-input">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[18px] text-primary">
                      {"inventory_2"}
                    </MaterialIcon>
                    {"\n            Order Quantity (Units)\n          "}
                  </label>
                  {"\n"}
                  <span className="font-label-sm text-label-sm text-tertiary font-semibold flex items-center gap-0.5">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[14px]">
                      {"local_shipping"}
                    </MaterialIcon>
                    {"\n            Bulk Batch\n          "}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <div className="flex items-center gap-3">
                  {"\n"}
                  <button aria-label="Decrease quantity by 50" className="h-[52px] px-4 rounded-xl bg-surface-container font-label-lg text-label-lg text-on-surface active:bg-surface-container-high active:scale-95 transition-all flex items-center gap-1" onClick={(event) => { event.stopPropagation(); setQuantity((current) => Math.max(1, current - 50)); }} type="button">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[18px]">
                      {"remove"}
                    </MaterialIcon>
                    {"\n"}
                    <span className="">
                      {"50"}
                    </span>
                    {"\n"}
                  </button>
                  {"\n"}
                  <div className="relative flex-1">
                    {"\n"}
                    <input className="w-full h-[52px] text-center rounded-xl bg-surface-container-low text-on-surface font-headline-sm text-headline-sm font-bold focus:bg-surface-container-lowest focus:outline-none focus:shadow-[0_0_0_2px_#9f3c16] transition-all" id="quantity-input" type="number" value={quantity} onChange={(event) => setQuantity(Math.max(1, Number(event.currentTarget.value) || 1))} min={1} required />
                    {"\n"}
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 font-label-sm text-label-sm text-on-surface-variant pointer-events-none">
                      {"pcs"}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                  <button aria-label="Increase quantity by 50" className="h-[52px] px-4 rounded-xl bg-surface-container font-label-lg text-label-lg text-on-surface active:bg-surface-container-high active:scale-95 transition-all flex items-center gap-1" onClick={(event) => { event.stopPropagation(); setQuantity((current) => current + 50); }} type="button">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[18px]">
                      {"add"}
                    </MaterialIcon>
                    {"\n"}
                    <span className="">
                      {"50"}
                    </span>
                    {"\n"}
                  </button>
                  {"\n"}
                </div>
                {"\n"}
                <div className="p-2.5 rounded-lg bg-tertiary/10 flex items-center gap-2 mt-1">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[18px] text-tertiary shrink-0">
                    {"check_circle"}
                  </MaterialIcon>
                  {"\n"}
                  <p className="font-body-sm text-body-sm text-tertiary">
                    {"\n            Qualifies for "}
                    <strong>
                      {"Fair-Trade Bulk Tier"}
                    </strong>
                    {" (100+ units, direct cluster pricing).\n          "}
                  </p>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="p-card-padding rounded-xl bg-surface-container-lowest shadow-[0_2px_8px_rgba(44,24,16,0.04)] space-y-space-xs">
                {"\n"}
                <label className="font-label-lg text-label-lg text-on-surface flex items-center gap-1.5">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[18px] text-primary">
                    {"payments"}
                  </MaterialIcon>
                  {"\n          Target Budget per Unit\n        "}
                </label>
                {"\n"}
                <div className="grid grid-cols-2 gap-2">
                  {"\n"}
                  <button aria-pressed={budgetTier === "standard"} className={`p-3 rounded-xl text-left active:scale-[0.98] transition-all ${budgetTier === "standard" ? "bg-surface-container ring-2 ring-primary/20" : "bg-surface-container-low opacity-85"}`} id="tier-standard" onClick={(event) => { event.stopPropagation(); setBudgetTier("standard"); }} type="button">
                    {"\n"}
                    <span className="block font-label-sm text-label-sm text-primary font-bold">
                      {"Standard Artisan"}
                    </span>
                    {"\n"}
                    <span className="block font-headline-sm text-headline-sm text-on-surface font-extrabold mt-0.5">
                      {"₹200 – ₹300"}
                    </span>
                    {"\n"}
                    <span className="block font-body-sm text-body-sm text-on-surface-variant">
                      {"Optimal baseline"}
                    </span>
                    {"\n"}
                  </button>
                  {"\n"}
                  <button aria-pressed={budgetTier === "master"} className={`p-3 rounded-xl text-left active:scale-[0.98] transition-all ${budgetTier === "master" ? "bg-surface-container ring-2 ring-primary/20" : "bg-surface-container-low opacity-85"}`} id="tier-master" onClick={(event) => { event.stopPropagation(); setBudgetTier("master"); }} type="button">
                    {"\n"}
                    <span className="block font-label-sm text-label-sm text-on-surface-variant font-bold">
                      {"Master Sculpted"}
                    </span>
                    {"\n"}
                    <span className="block font-headline-sm text-headline-sm text-on-surface font-extrabold mt-0.5">
                      {"₹350 – ₹450"}
                    </span>
                    {"\n"}
                    <span className="block font-body-sm text-body-sm text-on-surface-variant">
                      {"Fine filigree relief"}
                    </span>
                    {"\n"}
                  </button>
                  {"\n"}
                </div>
                {"\n"}
                <div className="p-3 rounded-lg bg-surface-container flex items-center justify-between mt-2">
                  {"\n"}
                  <div>
                    {"\n"}
                    <p className="font-label-sm text-label-sm text-on-surface-variant">
                      {"Est. Total Budget"}
                    </p>
                    {"\n"}
                    <p className="font-headline-sm text-headline-sm text-primary font-bold" id="total-budget-display">
                      {`₹${(quantity * minimumRate).toLocaleString("en-IN")} – ₹${(quantity * maximumRate).toLocaleString("en-IN")}`}
                    </p>
                    {"\n"}
                  </div>
                  {"\n"}
                  <div className="text-right">
                    {"\n"}
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm">
                      {"\n"}
                      <MaterialIcon className="material-symbols-outlined text-[14px]">
                        {"balance"}
                      </MaterialIcon>
                      {"\n              Fair wage verified\n            "}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="p-card-padding rounded-xl bg-surface-container-lowest shadow-[0_2px_8px_rgba(44,24,16,0.04)] space-y-space-xs">
                {"\n"}
                <label className="font-label-lg text-label-lg text-on-surface flex items-center gap-1.5" htmlFor="location-input">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[18px] text-primary">
                    {"pin_drop"}
                  </MaterialIcon>
                  {"\n          Delivery Hub & Location\n        "}
                </label>
                {"\n"}
                <div className="relative flex items-center">
                  {"\n"}
                  <input className="w-full h-[52px] px-4 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md focus:bg-surface-container-lowest focus:outline-none focus:shadow-[0_0_0_2px_#9f3c16] transition-all" id="location-input" type="text" defaultValue="Bengaluru, Karnataka" required />
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined absolute right-4 text-on-surface-variant text-[20px]">
                    {"near_me"}
                  </MaterialIcon>
                  {"\n"}
                </div>
                {"\n"}
                <div className="flex items-center justify-between text-on-surface-variant font-body-sm text-body-sm px-1">
                  {"\n"}
                  <span className="flex items-center gap-1">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[16px] text-tertiary">
                      {"hub"}
                    </MaterialIcon>
                    {"\n            Indiranagar Hub · 560038\n          "}
                  </span>
                  {"\n"}
                  <span className="text-primary font-semibold text-xs">
                    {"Direct Cluster Route"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="p-card-padding rounded-xl bg-surface-container-lowest shadow-[0_2px_8px_rgba(44,24,16,0.04)] space-y-space-xs">
                {"\n"}
                <label className="font-label-lg text-label-lg text-on-surface flex items-center gap-1.5">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[18px] text-primary">
                    {"event_available"}
                  </MaterialIcon>
                  {"\n          Required Within / Timeline\n        "}
                </label>
                {"\n"}
                <div className="grid grid-cols-3 gap-2">
                  {"\n"}
                  <button className="timeline-btn py-2.5 px-3 rounded-lg bg-surface-container-low text-center font-label-md text-label-md text-on-surface hover:bg-surface-container transition-all" type="button">
                    {"\n            15 Days\n          "}
                  </button>
                  {"\n"}
                  <button className="timeline-btn py-2.5 px-3 rounded-lg bg-primary text-on-primary font-label-md text-label-md text-center shadow-sm transition-all font-bold" type="button">
                    {"\n            30 Days\n          "}
                  </button>
                  {"\n"}
                  <button className="timeline-btn py-2.5 px-3 rounded-lg bg-surface-container-low text-center font-label-md text-label-md text-on-surface hover:bg-surface-container transition-all" type="button">
                    {"\n            45+ Days\n          "}
                  </button>
                  {"\n"}
                </div>
                {"\n"}
                <div className="p-2.5 rounded-lg bg-secondary-container/40 flex items-center gap-2 mt-1">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[18px] text-secondary shrink-0">
                    {"local_fire_department"}
                  </MaterialIcon>
                  {"\n"}
                  <p className="font-body-sm text-body-sm text-secondary">
                    {"\n"}
                    <strong>
                      {"Crafting pace:"}
                    </strong>
                    {" Allows 3 days kiln curing & 2 days safe transit.\n          "}
                  </p>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="p-card-padding rounded-xl bg-surface-container-lowest shadow-[0_2px_8px_rgba(44,24,16,0.04)] space-y-space-xs">
                {"\n"}
                <div className="flex items-center justify-between">
                  {"\n"}
                  <label className="font-label-lg text-label-lg text-on-surface flex items-center gap-1.5" htmlFor="craft-notes">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[18px] text-primary">
                      {"tune"}
                    </MaterialIcon>
                    {"\n            Custom Specifications & Notes\n          "}
                  </label>
                  {"\n"}
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    {"Optional"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <div className="relative">
                  {"\n"}
                  <textarea defaultValue="Festive Diwali oil lamps with floral rim engraving and earthen natural finish." className="w-full p-3 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md focus:bg-surface-container-lowest focus:outline-none focus:shadow-[0_0_0_2px_#9f3c16] transition-all resize-none" id="craft-notes" rows={3} />
                  {"\n"}
                  <button aria-label="Add verbal notes" className="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface active:scale-95 transition-transform" type="button">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[18px]">
                      {"keyboard_voice"}
                    </MaterialIcon>
                    {"\n"}
                  </button>
                  {"\n"}
                </div>
                {"\n"}
                <div className="flex items-center gap-2 pt-1 overflow-x-auto no-scrollbar">
                  {"\n"}
                  <button className="whitespace-nowrap px-2.5 py-1 rounded-full bg-surface-container font-label-sm text-label-sm text-on-surface-variant hover:text-on-surface" type="button">
                    {"\n            + Raw Terracotta\n          "}
                  </button>
                  {"\n"}
                  <button className="whitespace-nowrap px-2.5 py-1 rounded-full bg-surface-container font-label-sm text-label-sm text-on-surface-variant hover:text-on-surface" type="button">
                    {"\n            + Gift Box Packaging\n          "}
                  </button>
                  {"\n"}
                  <button className="whitespace-nowrap px-2.5 py-1 rounded-full bg-surface-container font-label-sm text-label-sm text-on-surface-variant hover:text-on-surface" type="button">
                    {"\n            + Sample First\n          "}
                  </button>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="p-card-padding rounded-xl bg-surface-container flex items-start gap-space-sm">
                {"\n"}
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[22px]">
                    {"verified_user"}
                  </MaterialIcon>
                  {"\n"}
                </div>
                {"\n"}
                <div className="flex-1 space-y-0.5">
                  {"\n"}
                  <h3 className="font-label-lg text-label-lg text-on-surface font-bold">
                    {"Craftora Escrow Protected"}
                  </h3>
                  {"\n"}
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                    {"\n            Funds held securely in milestone escrow. Payment is released to artisans only upon digital quality inspection and verified depot handover.\n          "}
                  </p>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="pt-space-xs space-y-space-sm">
                {"\n"}
                <button className="w-full h-[56px] rounded-xl bg-primary text-on-primary font-headline-sm text-headline-sm font-bold shadow-md hover:bg-primary-container active:scale-[0.98] transition-all flex items-center justify-center gap-2" id="submit-req-btn" type="submit">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[22px]">
                    {"smart_toy"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="">
                    {"Find Suitable Artisans"}
                  </span>
                  {"\n"}
                </button>
                {"\n"}
                <p className="text-center font-body-sm text-body-sm text-on-surface-variant px-2">
                  {"\n          Matches in seconds with nearby artisan workshops like "}
                  <span className="font-semibold text-on-surface">
                    {"Lakshmi's Pottery Studio"}
                  </span>
                  {"\n"}
                </p>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="p-3 rounded-xl bg-tertiary-container/15 flex items-center justify-between">
                {"\n"}
                <div className="flex items-center gap-2.5 min-w-0">
                  {"\n"}
                  <div className="w-2.5 h-2.5 rounded-full bg-tertiary animate-pulse" />
                  {"\n"}
                  <p className="font-label-md text-label-md text-on-surface truncate">
                    {"\n"}
                    <span className="font-bold text-tertiary">
                      {"94% Compatibility"}
                    </span>
                    {" with Lakshmi M. (Master Potter)\n          "}
                  </p>
                  {"\n"}
                </div>
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-tertiary text-[20px] shrink-0">
                  {"arrow_forward"}
                </MaterialIcon>
                {"\n"}
              </div>
              {"\n"}
            </form>
            {"\n"}
          </div>
          {"\n"}
        </div>
        {"\n"}
      </main>
      {"\n\n"}
    </StitchScreen>
  );
}


