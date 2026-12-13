import { StitchScreen } from "../../layouts/StitchScreen";
import { MaterialIcon } from "../../components/MaterialIcon";
import { ImageWithFallback } from "../../components/ImageWithFallback";
import { BottomNavigation } from "../../components/BottomNavigation";
import craftbridgeLogo from "../../assets/craftbridge-logo.jpeg";

export default function ProductDetailsPage() {
  return (
    <StitchScreen id="artisan-product-details" bodyClassName="bg-surface text-on-surface font-body-md text-body-md flex flex-col min-h-[884px]">
      <header className="fixed top-0 w-full z-50 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(44,24,16,0.04)] pt-safe">
        <div className="h-16 px-margin-mobile flex items-center justify-between">
          <div className="flex items-center gap-space-sm">
            <ImageWithFallback alt="Craftora Logo" className="h-8 w-auto object-contain" src={craftbridgeLogo} />
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm text-primary uppercase tracking-wider leading-none">
                {"Craftora"}
              </span>
              <h1 className="font-headline-sm text-headline-sm text-on-surface leading-tight">
                {"Products"}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-space-xs">
            <button aria-label="Notifications" className="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-variant/40 transition-colors" type="button">
              <MaterialIcon className="material-symbols-outlined text-[22px]">
                {"notifications"}
              </MaterialIcon>
            </button>
            <div className="p-0.5 rounded-full ring-2 ring-primary/20">
              <ImageWithFallback alt="Craftora Logo" className="w-8 h-8 rounded-full object-cover" src={craftbridgeLogo} />
            </div>
          </div>
        </div>
      </header>
      <main className="flex flex-col relative w-full pt-16 pb-28 bg-surface min-h-[884px]" data-stitch-vh="min-h-[884px]===min-h-screen">
        <div className="flex flex-col w-full">
          {"\n"}
          {"\n"}
          <div className="px-margin-mobile pt-space-sm pb-space-sm flex items-center justify-between">
            {"\n"}
            <button className="flex items-center gap-1.5 py-1.5 px-3 rounded-full bg-surface-container hover:bg-surface-variant transition-colors text-on-surface" type="button">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[18px]">
                {"arrow_back"}
              </MaterialIcon>
              {"\n"}
              <span className="font-label-sm text-label-sm">
                {"Back to Sell Everywhere"}
              </span>
              {"\n"}
            </button>
            {"\n"}
            <div className="flex items-center gap-1">
              {"\n"}
              <span className="inline-block w-2 h-2 rounded-full bg-tertiary animate-pulse" />
              {"\n"}
              <span className="font-label-sm text-label-sm text-tertiary">
                {"Amazon Karigar Ready"}
              </span>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="px-margin-mobile flex flex-col gap-space-md pb-space-xl">
            {"\n"}
            {"\n"}
            <div className="bg-secondary-container/60 rounded-xl p-card-padding shadow-sm flex items-start gap-space-sm">
              {"\n"}
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-primary">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[20px]">
                  {"auto_awesome"}
                </MaterialIcon>
                {"\n"}
              </div>
              {"\n"}
              <div className="flex flex-col min-w-0">
                {"\n"}
                <div className="flex items-center justify-between gap-1">
                  {"\n"}
                  <span className="font-label-md text-label-md text-on-secondary-container">
                    {"Craftora AI Engine"}
                  </span>
                  {"\n"}
                  <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-surface-container-lowest text-primary">
                    {"Auto-Mapped"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                  {"\n          AI generated this structured Amazon Seller listing directly from your workshop voice notes and pottery photos.\n        "}
                </p>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="bg-surface-container-lowest rounded-xl shadow-md overflow-hidden flex flex-col">
              {"\n"}
              {"\n"}
              <div className="bg-surface-container-high px-card-padding py-2 flex items-center justify-between">
                {"\n"}
                <div className="flex items-center gap-1.5">
                  {"\n"}
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                    {"Marketplace View"}
                  </span>
                  {"\n"}
                  <span className="px-1.5 py-0.5 rounded bg-surface-variant font-label-sm text-label-sm text-on-surface-variant">
                    {"IN · amazon.in"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm">
                  {"\n"}
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                  {"\n          Not Yet Submitted\n        "}
                </span>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="relative bg-surface-container-low p-4 flex flex-col items-center">
                {"\n"}
                {"\n"}
                <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
                  {"\n"}
                  <span className="px-2.5 py-1 rounded-full bg-tertiary-container text-on-tertiary-container font-label-sm text-label-sm shadow-sm flex items-center gap-1">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[14px]">
                      {"verified"}
                    </MaterialIcon>
                    {" Karigar Handcrafted\n          "}
                  </span>
                  {"\n"}
                  <span className="px-2 py-0.5 rounded bg-surface-container-lowest/90 backdrop-blur font-label-sm text-label-sm text-on-surface-variant shadow-sm">
                    {"\n            High Res 2048px\n          "}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <button aria-label="Zoom listing image" className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-surface-container-lowest/90 backdrop-blur text-on-surface flex items-center justify-center shadow-sm hover:scale-105 active:scale-95 transition-transform" type="button">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[18px]">
                    {"zoom_in"}
                  </MaterialIcon>
                  {"\n"}
                </button>
                {"\n"}
                {"\n"}
                <div className="desktop-marketplace-preview w-full aspect-square max-w-[320px] rounded-xl overflow-hidden bg-surface-container-lowest flex items-center justify-center shadow-sm relative">
                  {"\n"}
                  <ImageWithFallback alt="Handmade Carved Terracotta Water Pitcher" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida/AEtjO1WZNUTHVpBAGVxKRScHlUeCaeocNiZAlcGJ15LQZDr0w0y5NRbhFqQ8PU8ZNnenwUEXeaoXYcpnISnPr_ieZ2p3CXg1x_7uZgwHsrlW7TVdZwTaJInyApjLcX742-n83wKSAJteucp5khFHw-Ow9FOX0snW5lAeVr2AEmf8Y0V3Acc5A-kbwHvlhXwxMyiDp86x3eMN_ol5PFIQPD_Px_RnguocNhtHod6Psf_WQ5ghFLu3duXN8d_u" />
                  {"\n"}
                </div>
                {"\n"}
                {"\n"}
                <div className="flex items-center justify-center gap-2 mt-3 w-full">
                  {"\n"}
                  <div className="w-12 h-12 rounded-lg bg-surface-container-lowest shadow-sm overflow-hidden p-0.5">
                    {"\n"}
                    <ImageWithFallback alt="Angle 1" className="w-full h-full object-cover rounded" src="https://lh3.googleusercontent.com/aida/AEtjO1WZNUTHVpBAGVxKRScHlUeCaeocNiZAlcGJ15LQZDr0w0y5NRbhFqQ8PU8ZNnenwUEXeaoXYcpnISnPr_ieZ2p3CXg1x_7uZgwHsrlW7TVdZwTaJInyApjLcX742-n83wKSAJteucp5khFHw-Ow9FOX0snW5lAeVr2AEmf8Y0V3Acc5A-kbwHvlhXwxMyiDp86x3eMN_ol5PFIQPD_Px_RnguocNhtHod6Psf_WQ5ghFLu3duXN8d_u" />
                    {"\n"}
                  </div>
                  {"\n"}
                  <div className="w-12 h-12 rounded-lg bg-surface-container p-0.5 flex flex-col items-center justify-center text-on-surface-variant cursor-pointer hover:bg-surface-variant">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[18px]">
                      {"texture"}
                    </MaterialIcon>
                    {"\n"}
                    <span className="font-label-sm text-label-sm text-[9px] leading-tight">
                      {"Detail"}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                  <div className="w-12 h-12 rounded-lg bg-surface-container p-0.5 flex flex-col items-center justify-center text-on-surface-variant cursor-pointer hover:bg-surface-variant">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[18px]">
                      {"straighten"}
                    </MaterialIcon>
                    {"\n"}
                    <span className="font-label-sm text-label-sm text-[9px] leading-tight">
                      {"Scale"}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                  <div className="w-12 h-12 rounded-lg bg-surface-container p-0.5 flex flex-col items-center justify-center text-on-surface-variant cursor-pointer hover:bg-surface-variant">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[18px]">
                      {"package_2"}
                    </MaterialIcon>
                    {"\n"}
                    <span className="font-label-sm text-label-sm text-[9px] leading-tight">
                      {"Pack"}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="p-card-padding flex flex-col gap-space-md">
                {"\n"}
                {"\n"}
                <div className="flex items-center justify-between border-b pb-2">
                  {"\n"}
                  <div className="flex items-center gap-1.5">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[18px] text-primary">
                      {"storefront"}
                    </MaterialIcon>
                    {"\n"}
                    <a className="font-label-md text-label-md text-primary hover:underline" href="#">
                      {"\n              Brand: Craftora Artisan · Mud & Fire Studio\n            "}
                    </a>
                    {"\n"}
                  </div>
                  {"\n"}
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    {"Seller ID: CB-IN-8834"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                {"\n"}
                <div className="flex flex-col gap-1">
                  {"\n"}
                  <div className="flex items-center justify-between">
                    {"\n"}
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      {"SEO Optimized Title (148 chars)"}
                    </span>
                    {"\n"}
                    <button className="text-primary hover:text-primary-container flex items-center gap-0.5 font-label-sm text-label-sm" type="button">
                      {"\n"}
                      <MaterialIcon className="material-symbols-outlined text-[14px]">
                        {"edit"}
                      </MaterialIcon>
                      {" Edit\n            "}
                    </button>
                    {"\n"}
                  </div>
                  {"\n"}
                  <h2 className="font-headline-sm text-headline-sm text-on-surface leading-snug">
                    {"\n            Traditional Handmade Terracotta Water Pot — Natural Unglazed Red Clay Pitcher with Floral Hand-Carvings, Naturally Cooling Beverage Storage Vessel (1.5L)\n          "}
                  </h2>
                  {"\n"}
                </div>
                {"\n"}
                {"\n"}
                <div className="flex items-center gap-2">
                  {"\n"}
                  <div className="flex text-surface-tint">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[18px]" style={{"fontVariationSettings": "'FILL' 1"}}>
                      {"star"}
                    </MaterialIcon>
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[18px]" style={{"fontVariationSettings": "'FILL' 1"}}>
                      {"star"}
                    </MaterialIcon>
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[18px]" style={{"fontVariationSettings": "'FILL' 1"}}>
                      {"star"}
                    </MaterialIcon>
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[18px]" style={{"fontVariationSettings": "'FILL' 1"}}>
                      {"star"}
                    </MaterialIcon>
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[18px]" style={{"fontVariationSettings": "'FILL' 1"}}>
                      {"star_half"}
                    </MaterialIcon>
                    {"\n"}
                  </div>
                  {"\n"}
                  <span className="font-label-md text-label-md text-on-surface">
                    {"4.8"}
                  </span>
                  {"\n"}
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    {"(Projected Benchmark)"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                {"\n"}
                <div className="bg-surface-container-low rounded-xl p-space-sm flex flex-col gap-1">
                  {"\n"}
                  <div className="flex items-baseline gap-2">
                    {"\n"}
                    <span className="font-headline-md text-headline-md text-primary font-bold">
                      {"₹899"}
                    </span>
                    {"\n"}
                    <span className="font-body-sm text-body-sm text-on-surface-variant line-through">
                      {"M.R.P.: ₹1,200"}
                    </span>
                    {"\n"}
                    <span className="px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-bold">
                      {"\n              25% Off\n            "}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                  <div className="flex items-center gap-1.5 text-on-surface-variant font-body-sm text-body-sm">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[16px] text-tertiary">
                      {"local_shipping"}
                    </MaterialIcon>
                    {"\n"}
                    <span className="">
                      {"Estimated Payout per Sale: "}
                      <strong className="text-on-surface font-semibold">
                        {"₹742"}
                      </strong>
                      {" (after Amazon referral fee)"}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
                {"\n"}
                <div className="flex flex-col gap-2.5">
                  {"\n"}
                  <span className="font-label-lg text-label-lg text-on-surface">
                    {"Key Feature Bullets (Amazon Standard)"}
                  </span>
                  {"\n"}
                  <div className="flex flex-col gap-2 bg-surface-container-low rounded-xl p-space-sm">
                    {"\n"}
                    <div className="flex items-start gap-2">
                      {"\n"}
                      <MaterialIcon className="material-symbols-outlined text-[18px] text-tertiary shrink-0 mt-0.5">
                        {"check_circle"}
                      </MaterialIcon>
                      {"\n"}
                      <p className="font-body-sm text-body-sm text-on-surface">
                        {"\n"}
                        <strong className="font-semibold text-on-surface">
                          {"Handmade by skilled artisans:"}
                        </strong>
                        {" Wheel-thrown by master artisan Lakshmi using generational techniques passed down through centuries in rural Madhya Pradesh.\n              "}
                      </p>
                      {"\n"}
                    </div>
                    {"\n"}
                    <div className="flex items-start gap-2">
                      {"\n"}
                      <MaterialIcon className="material-symbols-outlined text-[18px] text-tertiary shrink-0 mt-0.5">
                        {"check_circle"}
                      </MaterialIcon>
                      {"\n"}
                      <p className="font-body-sm text-body-sm text-on-surface">
                        {"\n"}
                        <strong className="font-semibold text-on-surface">
                          {"Natural terracotta:"}
                        </strong>
                        {" 100% pure riverbed red clay, kiln-cured without toxic lead or synthetic glaze, preserving natural water mineral sweetness.\n              "}
                      </p>
                      {"\n"}
                    </div>
                    {"\n"}
                    <div className="flex items-start gap-2">
                      {"\n"}
                      <MaterialIcon className="material-symbols-outlined text-[18px] text-tertiary shrink-0 mt-0.5">
                        {"check_circle"}
                      </MaterialIcon>
                      {"\n"}
                      <p className="font-body-sm text-body-sm text-on-surface">
                        {"\n"}
                        <strong className="font-semibold text-on-surface">
                          {"Traditional craft:"}
                        </strong>
                        {" Intricate deeply carved floral motifs etched directly into wet clay, reflecting sacred rural Indian heritage patterns.\n              "}
                      </p>
                      {"\n"}
                    </div>
                    {"\n"}
                    <div className="flex items-start gap-2">
                      {"\n"}
                      <MaterialIcon className="material-symbols-outlined text-[18px] text-tertiary shrink-0 mt-0.5">
                        {"check_circle"}
                      </MaterialIcon>
                      {"\n"}
                      <p className="font-body-sm text-body-sm text-on-surface">
                        {"\n"}
                        <strong className="font-semibold text-on-surface">
                          {"Eco-friendly:"}
                        </strong>
                        {" Naturally cools water 4-6°C via porous microscopic evaporative cooling without electricity or synthetic filters.\n              "}
                      </p>
                      {"\n"}
                    </div>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
                {"\n"}
                <div className="flex flex-col gap-2">
                  {"\n"}
                  <div className="flex items-center justify-between">
                    {"\n"}
                    <div className="flex items-center gap-1.5">
                      {"\n"}
                      <MaterialIcon className="material-symbols-outlined text-[16px] text-primary">
                        {"key"}
                      </MaterialIcon>
                      {"\n"}
                      <span className="font-label-md text-label-md text-on-surface">
                        {"Indexed Search Keywords"}
                      </span>
                      {"\n"}
                    </div>
                    {"\n"}
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      {"7 of 15 slots used"}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                  <div className="flex flex-wrap gap-1.5">
                    {"\n"}
                    <span className="px-2.5 py-1 rounded-full bg-surface-container font-label-sm text-label-sm text-on-surface flex items-center gap-1">
                      {"\n              Terracotta "}
                      <MaterialIcon className="material-symbols-outlined text-[12px] text-outline">
                        {"verified"}
                      </MaterialIcon>
                      {"\n"}
                    </span>
                    {"\n"}
                    <span className="px-2.5 py-1 rounded-full bg-surface-container font-label-sm text-label-sm text-on-surface flex items-center gap-1">
                      {"\n              Handmade "}
                      <MaterialIcon className="material-symbols-outlined text-[12px] text-outline">
                        {"verified"}
                      </MaterialIcon>
                      {"\n"}
                    </span>
                    {"\n"}
                    <span className="px-2.5 py-1 rounded-full bg-surface-container font-label-sm text-label-sm text-on-surface flex items-center gap-1">
                      {"\n              Pottery "}
                      <MaterialIcon className="material-symbols-outlined text-[12px] text-outline">
                        {"verified"}
                      </MaterialIcon>
                      {"\n"}
                    </span>
                    {"\n"}
                    <span className="px-2.5 py-1 rounded-full bg-surface-container font-label-sm text-label-sm text-on-surface flex items-center gap-1">
                      {"\n              Traditional Craft\n            "}
                    </span>
                    {"\n"}
                    <span className="px-2.5 py-1 rounded-full bg-surface-container font-label-sm text-label-sm text-on-surface flex items-center gap-1">
                      {"\n              Clay Pot\n            "}
                    </span>
                    {"\n"}
                    <span className="px-2.5 py-1 rounded-full bg-surface-container font-label-sm text-label-sm text-on-surface flex items-center gap-1">
                      {"\n              Earthenware\n            "}
                    </span>
                    {"\n"}
                    <span className="px-2.5 py-1 rounded-full bg-surface-container font-label-sm text-label-sm text-on-surface flex items-center gap-1">
                      {"\n              Eco Cooler\n            "}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
                {"\n"}
                <div className="bg-surface-container rounded-xl p-card-padding flex flex-col gap-2">
                  {"\n"}
                  <span className="font-label-md text-label-md text-on-surface flex items-center gap-1.5">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[18px] text-secondary">
                      {"verified_user"}
                    </MaterialIcon>
                    {"\n            Amazon Fulfillment & Compliance\n          "}
                  </span>
                  {"\n"}
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    {"\n"}
                    <div className="p-2 rounded-lg bg-surface-container-lowest flex flex-col">
                      {"\n"}
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        {"Harmonized Code"}
                      </span>
                      {"\n"}
                      <span className="font-label-md text-label-md text-on-surface font-semibold">
                        {"HSN 691200"}
                      </span>
                      {"\n"}
                    </div>
                    {"\n"}
                    <div className="p-2 rounded-lg bg-surface-container-lowest flex flex-col">
                      {"\n"}
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        {"GST Tax Rate"}
                      </span>
                      {"\n"}
                      <span className="font-label-md text-label-md text-on-surface font-semibold">
                        {"5% Calculated"}
                      </span>
                      {"\n"}
                    </div>
                    {"\n"}
                  </div>
                  {"\n"}
                  <div className="flex items-center gap-2 mt-1 text-on-surface-variant font-body-sm text-body-sm">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[18px] text-tertiary shrink-0">
                      {"inventory"}
                    </MaterialIcon>
                    {"\n"}
                    <span className="">
                      {"Fragile Pottery Packaging Guidelines applied with bubble corrugation buffer."}
                    </span>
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
            <div className="bg-surface-container-low rounded-xl p-space-sm flex items-center justify-between shadow-sm">
              {"\n"}
              <div className="flex items-center gap-2.5 min-w-0">
                {"\n"}
                <div className="w-10 h-10 rounded-full bg-primary/15 text-primary flex items-center justify-center shrink-0">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[20px]">
                    {"mic"}
                  </MaterialIcon>
                  {"\n"}
                </div>
                {"\n"}
                <div className="flex flex-col min-w-0">
                  {"\n"}
                  <span className="font-label-md text-label-md text-on-surface truncate">
                    {"Need adjustments?"}
                  </span>
                  {"\n"}
                  <span className="font-body-sm text-body-sm text-on-surface-variant truncate">
                    {"Speak changes in Hindi, Tamil, or Bengali"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              <button className="px-3 py-1.5 rounded-full bg-primary text-on-primary font-label-sm text-label-sm font-semibold shrink-0 active:scale-95 transition-transform" type="button">
                {"\n        Speak Edit\n      "}
              </button>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="flex flex-col gap-space-sm pt-space-xs">
              {"\n"}
              <button className="w-full h-[52px] rounded-xl bg-primary text-on-primary font-label-lg text-label-lg flex items-center justify-center gap-2 shadow-md active:scale-98 transition-all hover:bg-primary-container" type="button">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[20px]">
                  {"arrow_back"}
                </MaterialIcon>
                {"\n        Back to Sell Everywhere\n      "}
              </button>
              {"\n"}
              <button className="w-full py-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface-variant font-label-md text-label-md text-center transition-colors" type="button">
                {"\n        Return to Smart Catalog\n      "}
              </button>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
        </div>
      </main>
      <BottomNavigation variant="commerce" active="products" />
      {"\n\n"}
    </StitchScreen>
  );
}


