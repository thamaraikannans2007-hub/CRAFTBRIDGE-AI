import { StitchScreen } from "../../layouts/StitchScreen";
import { MaterialIcon } from "../../components/MaterialIcon";
import { ImageWithFallback } from "../../components/ImageWithFallback";
import { BottomNavigation } from "../../components/BottomNavigation";

export default function SmartCatalogPage() {
  return (
    <StitchScreen id="smart-catalog" bodyClassName="bg-surface text-on-surface font-body-md text-body-md flex flex-col min-h-[884px] antialiased selection:bg-secondary-container">
      <header className="fixed top-0 w-full z-50 pt-safe bg-surface/85 backdrop-blur-xl shadow-[0_2px_8px_rgba(44,24,16,0.04)]">
        <div className="h-16 px-margin-mobile flex items-center justify-between">
          <div className="flex items-center gap-space-sm">
            <ImageWithFallback alt="Craftora" className="h-8 w-auto object-contain" src="https://lh3.googleusercontent.com/aida/ALJJyrDUqcjQNq6lV2BgpKO8edeFmpzm3VcvyfPF-LQAexs-KSZ9ZnlgFAVVtQ0bMfI0PK2qSYrS0H74ByK9SW_uXs3qSTUXPntDASuKTFKilm26pMi38jKDr8HwXxeu-g6xKx78dkhbf5ADf9JJoMhY7yM4odB5NeFJTESxnjp6RYiqt4wPBoqUrtzTTxUQVfEgFqQaCwJcG0ruX03EGe6Ik_jlc6CCvGrQc5frdfrdZgXIzalRh0A" />
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm text-primary tracking-wider uppercase leading-none">
                {"Craftora"}
              </span>
              <h1 className="font-headline-sm text-headline-sm text-on-surface leading-tight">
                {"Artisan Hub"}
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
        <div className="flex flex-col w-full pb-6 space-y-4">
          {"\n"}
          {"\n"}
          <div className="flex flex-col space-y-2">
            {"\n"}
            <div className="flex items-center justify-between">
              {"\n"}
              <a className="inline-flex items-center gap-1 text-on-surface-variant hover:text-primary transition-colors py-1.5 px-2 -ml-2 rounded-lg active:bg-surface-container" href="#">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[20px]">
                  {"arrow_back"}
                </MaterialIcon>
                {"\n"}
                <span className="font-label-md text-label-md">
                  {"Back"}
                </span>
                {"\n"}
              </a>
              {"\n"}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary-container/15 text-tertiary">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[15px]" style={{"fontVariationSettings": "'FILL' 1"}}>
                  {"verified"}
                </MaterialIcon>
                {"\n"}
                <span className="font-label-sm text-label-sm">
                  {"AI Generated & Verified"}
                </span>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
            <div>
              {"\n"}
              <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface tracking-tight">
                {"AI Generated Smart Catalog"}
              </h2>
              {"\n"}
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                {"Review your market-ready listing before publishing"}
              </p>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="relative w-full rounded-2xl overflow-hidden bg-surface-container shadow-md">
            {"\n"}
            <div className="relative w-full aspect-[4/3] max-h-72 overflow-hidden">
              {"\n"}
              <ImageWithFallback alt="Traditional Handcrafted Terracotta Water Pot" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida/AEtjO1WZNUTHVpBAGVxKRScHlUeCaeocNiZAlcGJ15LQZDr0w0y5NRbhFqQ8PU8ZNnenwUEXeaoXYcpnISnPr_ieZ2p3CXg1x_7uZgwHsrlW7TVdZwTaJInyApjLcX742-n83wKSAJteucp5khFHw-Ow9FOX0snW5lAeVr2AEmf8Y0V3Acc5A-kbwHvlhXwxMyiDp86x3eMN_ol5PFIQPD_Px_RnguocNhtHod6Psf_WQ5ghFLu3duXN8d_u" />
              {"\n"}
              <div className="absolute inset-0 bg-gradient-to-t from-on-surface/75 via-on-surface/20 to-transparent" />
              {"\n"}
              {"\n"}
              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                {"\n"}
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-lowest/90 backdrop-blur-md text-secondary font-label-sm text-label-sm shadow-sm">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[14px]">
                    {"spa"}
                  </MaterialIcon>
                  {"\n          100% Natural Red Clay\n        "}
                </span>
                {"\n"}
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-lowest/90 backdrop-blur-md text-primary font-label-sm text-label-sm shadow-sm">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[14px]">
                    {"handshake"}
                  </MaterialIcon>
                  {"\n          Handcrafted\n        "}
                </span>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                {"\n"}
                <div>
                  {"\n"}
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-primary text-on-primary font-label-sm text-label-sm mb-1.5 shadow-sm">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[12px]">
                      {"auto_awesome"}
                    </MaterialIcon>
                    {"\n            AI Generated\n          "}
                  </div>
                  {"\n"}
                  <h3 className="font-headline-md text-headline-md text-surface-container-lowest leading-snug drop-shadow-sm">
                    {"\n            Traditional Terracotta Water Pot\n          "}
                  </h3>
                  {"\n"}
                </div>
                {"\n"}
                <button aria-label="Expand craft photography" className="w-9 h-9 rounded-full bg-surface-container-lowest/80 backdrop-blur-md text-on-surface flex items-center justify-center shrink-0 active:scale-95 transition-transform shadow" type="button">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[18px]">
                    {"photo_library"}
                  </MaterialIcon>
                  {"\n"}
                </button>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="grid grid-cols-2 gap-2.5">
            {"\n"}
            <div className="bg-surface-container-low rounded-xl p-3 flex flex-col justify-between shadow-sm">
              {"\n"}
              <div className="flex items-center gap-1.5 text-on-surface-variant mb-1">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[17px]">
                  {"category"}
                </MaterialIcon>
                {"\n"}
                <span className="font-label-sm text-label-sm uppercase tracking-wider">
                  {"Category"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <p className="font-label-lg text-label-lg text-on-surface font-semibold">
                {"Home & Kitchen"}
              </p>
              {"\n"}
            </div>
            {"\n"}
            <div className="bg-surface-container-low rounded-xl p-3 flex flex-col justify-between shadow-sm">
              {"\n"}
              <div className="flex items-center gap-1.5 text-on-surface-variant mb-1">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[17px]">
                  {"layers"}
                </MaterialIcon>
                {"\n"}
                <span className="font-label-sm text-label-sm uppercase tracking-wider">
                  {"Material"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <p className="font-label-lg text-label-lg text-on-surface font-semibold">
                {"Natural Terracotta"}
              </p>
              {"\n"}
            </div>
            {"\n"}
            <div className="bg-surface-container-low rounded-xl p-3 flex flex-col justify-between shadow-sm">
              {"\n"}
              <div className="flex items-center gap-1.5 text-on-surface-variant mb-1">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[17px]">
                  {"palette"}
                </MaterialIcon>
                {"\n"}
                <span className="font-label-sm text-label-sm uppercase tracking-wider">
                  {"Craft Type"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <p className="font-label-lg text-label-lg text-on-surface font-semibold">
                {"Traditional Pottery"}
              </p>
              {"\n"}
            </div>
            {"\n"}
            <div className="bg-surface-container-low rounded-xl p-3 flex flex-col justify-between shadow-sm">
              {"\n"}
              <div className="flex items-center gap-1.5 text-on-surface-variant mb-1">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[17px]">
                  {"schedule"}
                </MaterialIcon>
                {"\n"}
                <span className="font-label-sm text-label-sm uppercase tracking-wider">
                  {"Production"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <p className="font-label-lg text-label-lg text-on-surface font-semibold">
                {"3 Days Turnaround"}
              </p>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="space-y-2">
            {"\n"}
            <div className="flex items-center justify-between">
              {"\n"}
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                {"Discovery Tags"}
              </span>
              {"\n"}
              <span className="font-label-sm text-label-sm text-primary">
                {"4 AI Optimized"}
              </span>
              {"\n"}
            </div>
            {"\n"}
            <div className="flex flex-wrap gap-2">
              {"\n"}
              <button className="px-3 py-1.5 rounded-full bg-secondary-container text-on-secondary-container font-label-md text-label-md flex items-center gap-1 active:scale-95 transition-all shadow-sm" type="button">
                {"\n"}
                <span className="">
                  {"#Handmade"}
                </span>
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[14px]">
                  {"check"}
                </MaterialIcon>
                {"\n"}
              </button>
              {"\n"}
              <button className="px-3 py-1.5 rounded-full bg-secondary-container text-on-secondary-container font-label-md text-label-md flex items-center gap-1 active:scale-95 transition-all shadow-sm" type="button">
                {"\n"}
                <span className="">
                  {"#Pottery"}
                </span>
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[14px]">
                  {"check"}
                </MaterialIcon>
                {"\n"}
              </button>
              {"\n"}
              <button className="px-3 py-1.5 rounded-full bg-secondary-container text-on-secondary-container font-label-md text-label-md flex items-center gap-1 active:scale-95 transition-all shadow-sm" type="button">
                {"\n"}
                <span className="">
                  {"#TraditionalCraft"}
                </span>
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[14px]">
                  {"check"}
                </MaterialIcon>
                {"\n"}
              </button>
              {"\n"}
              <button className="px-3 py-1.5 rounded-full bg-secondary-container text-on-secondary-container font-label-md text-label-md flex items-center gap-1 active:scale-95 transition-all shadow-sm" type="button">
                {"\n"}
                <span className="">
                  {"#EcoFriendly"}
                </span>
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[14px]">
                  {"check"}
                </MaterialIcon>
                {"\n"}
              </button>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="bg-surface-container rounded-2xl p-card-padding space-y-3 shadow-sm">
            {"\n"}
            <div className="flex items-center justify-between">
              {"\n"}
              <div className="flex items-center gap-1.5">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-primary text-[20px]">
                  {"psychology"}
                </MaterialIcon>
                {"\n"}
                <h4 className="font-headline-sm text-headline-sm text-on-surface">
                  {"AI Generated Description"}
                </h4>
                {"\n"}
              </div>
              {"\n"}
              <button className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-highest text-on-surface-variant hover:text-primary transition-colors active:scale-95" id="readAloudBtn" type="button">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[16px] text-primary" id="speakerIcon">
                  {"volume_up"}
                </MaterialIcon>
                {"\n"}
                <span className="font-label-sm text-label-sm" id="speakerLabel">
                  {"Kannada 🔊"}
                </span>
                {"\n"}
              </button>
              {"\n"}
            </div>
            {"\n"}
            <p className="font-body-md text-body-md text-on-surface leading-relaxed">
              {"\n      Handcrafted using traditional pottery techniques by skilled local artisans. Made from natural terracotta and shaped using time-honored methods.\n    "}
            </p>
            {"\n"}
            <div className="p-3 rounded-xl bg-surface-container-low flex items-start gap-2.5">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-tertiary text-[20px] shrink-0 mt-0.5">
                {"water_drop"}
              </MaterialIcon>
              {"\n"}
              <p className="font-body-sm text-body-sm text-on-surface-variant italic">
                {"\n        \"Retains water coolness naturally without electricity, adding vital earthen minerals.\"\n      "}
              </p>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="bg-surface-container-highest/60 rounded-2xl p-card-padding flex flex-col space-y-2 shadow-sm">
            {"\n"}
            <div className="flex items-center justify-between">
              {"\n"}
              <div className="flex items-center gap-1.5">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-tertiary text-[20px]">
                  {"trending_up"}
                </MaterialIcon>
                {"\n"}
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                  {"Intelligent Pricing"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <span className="px-2 py-0.5 rounded-full bg-tertiary-container/20 text-tertiary font-label-sm text-label-sm font-semibold">
                {"\n        +42% Fair Margin\n      "}
              </span>
              {"\n"}
            </div>
            {"\n"}
            <div className="flex items-baseline gap-2">
              {"\n"}
              <span className="font-label-lg text-label-lg text-on-surface-variant">
                {"Suggested Price:"}
              </span>
              {"\n"}
              <span className="font-headline-xl-mobile text-headline-xl-mobile font-extrabold text-primary">
                {"₹899"}
              </span>
              {"\n"}
            </div>
            {"\n"}
            <div className="flex items-center gap-1.5 text-on-surface-variant pt-1">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[15px] text-secondary">
                {"insights"}
              </MaterialIcon>
              {"\n"}
              <p className="font-body-sm text-body-sm">
                {"\n        Calculated from 148 recent regional artisan sales, maximizing fair artisan profit.\n      "}
              </p>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="space-y-2.5 pt-2">
            {"\n"}
            {"\n"}
            <div className="grid grid-cols-2 gap-2.5">
              {"\n"}
              <button className="h-[50px] px-3 rounded-xl bg-surface-container-lowest text-on-surface font-label-lg text-label-lg flex items-center justify-center gap-2 active:scale-98 transition-all shadow-sm hover:bg-surface-container-low" type="button">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[18px]">
                  {"edit"}
                </MaterialIcon>
                {"\n"}
                <span className="">
                  {"Edit Details"}
                </span>
                {"\n"}
              </button>
              {"\n"}
              <button className="h-[50px] px-3 rounded-xl bg-secondary-container text-on-secondary-container font-label-lg text-label-lg flex items-center justify-center gap-2 active:scale-98 transition-all shadow-sm hover:opacity-95" type="button">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[20px] text-primary">
                  {"mic"}
                </MaterialIcon>
                {"\n"}
                <span className="">
                  {"Edit with Voice"}
                </span>
                {"\n"}
              </button>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <button className="w-full h-[54px] rounded-xl bg-primary text-on-primary font-label-lg text-label-lg font-bold flex items-center justify-center gap-2 shadow-[0_8px_16px_rgba(159,60,22,0.3)] active:scale-[0.99] transition-all" type="button">
              {"\n"}
              <span className="">
                {"Continue to Sell Everywhere"}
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
        </div>
        {"\n"}
      </main>
      <BottomNavigation variant="artisan" active="home" />
      {"\n\n"}
    </StitchScreen>
  );
}


