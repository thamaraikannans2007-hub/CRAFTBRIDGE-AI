import { StitchScreen } from "../../layouts/StitchScreen";
import { MaterialIcon } from "../../components/MaterialIcon";
import { ImageWithFallback } from "../../components/ImageWithFallback";
import craftbridgeLogo from "../../assets/craftbridge-logo.jpeg";

export default function LeatherProductPage() {
  return (
    <StitchScreen id="leather-product" bodyClassName="bg-surface font-body-md text-body-md text-on-surface flex flex-col min-h-[884px] selection:bg-secondary-container">
      <header className="fixed top-0 inset-x-0 z-50 bg-surface/80 backdrop-blur-xl pt-safe shadow-[0_1px_8px_rgba(44,24,16,0.04)]">
        <div className="h-16 px-margin-mobile flex items-center justify-between gap-space-sm">
          <div className="flex items-center gap-space-xs min-w-0 flex-1">
            <button aria-label="Go Back" className="w-11 h-11 -ml-space-xs flex items-center justify-center rounded-full text-on-surface hover:bg-surface-container active:scale-95 transition-all" type="button">
              <MaterialIcon className="material-symbols-outlined text-[24px]">
                {"arrow_back"}
              </MaterialIcon>
            </button>
            <ImageWithFallback alt="Craftora Logo" className="h-7 w-auto object-contain shrink-0" src={craftbridgeLogo} />
            <h1 className="font-headline-sm text-headline-sm text-on-surface font-bold truncate ml-space-xs">
              {"Craft Story Detail"}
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
        <div className="desktop-leather-product-layout flex flex-col w-full">
          {"\n"}
          {"\n"}
          <div className="desktop-leather-audio px-margin-mobile pt-space-sm">
            {"\n"}
            <div className="bg-secondary-container/60 rounded-xl p-space-sm flex items-center justify-between shadow-sm">
              {"\n"}
              <div className="flex items-center gap-space-sm min-w-0">
                {"\n"}
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-on-primary shrink-0 animate-pulse">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[18px]">
                    {"graphic_eq"}
                  </MaterialIcon>
                  {"\n"}
                </div>
                {"\n"}
                <div className="truncate">
                  {"\n"}
                  <p className="font-label-sm text-on-secondary-container uppercase tracking-wider">
                    {"AI Craft Audio Story"}
                  </p>
                  {"\n"}
                  <p className="font-body-sm text-on-secondary-container font-semibold truncate">
                    {"Listen to Ravi craft these Kolhapuris (1:14)"}
                  </p>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              <button className="px-3 py-1.5 bg-primary text-on-primary font-label-sm rounded-full active:scale-95 transition-transform shrink-0 flex items-center gap-1 shadow-sm" id="audio-toggle-btn" type="button">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[14px]">
                  {"play_arrow"}
                </MaterialIcon>
                {"\n"}
                <span className="">
                  {"Listen"}
                </span>
                {"\n"}
              </button>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="desktop-leather-gallery relative w-full px-margin-mobile pt-space-md">
            {"\n"}
            <div className="relative w-full rounded-2xl overflow-hidden bg-surface-container shadow-md aspect-square">
              {"\n"}
              {"\n"}
              <ImageWithFallback alt="Handcrafted Kolhapuri leather slippers mojari with vibrant intricate embroidery resting on vintage weathered wood" className="w-full h-full object-cover select-none" src="https://lh3.googleusercontent.com/aida/AEtjO1WPQMh7Jkc8-cmiSGpptH2TWrhZqDR7VsAOrUcq-D93LFtk2uvxxitrD2jJfVKBJmMTC-I4KSWjOzQVnlcI5utMaeW1SuKcfzXzzCfoBOIFDIM34rVJydNCCNsJen5VLPfoUYMcbenlbl_8lg8B6jgp_h5v-cHC8i8w3tokeM0auNMKVtAxKm4ESkKSOmzEGW_P_e3ZhCmycJLAP5o8eOnnYFCfm7xyqBZron6xroI5yfkdsqKIQIMlSQ" />
              {"\n"}
              {"\n"}
              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 items-center">
                {"\n"}
                <span className="bg-surface/90 backdrop-blur-md px-2.5 py-1 rounded-full font-label-sm text-on-surface font-semibold shadow-sm flex items-center gap-1">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-tertiary text-[14px]" style={{"fontVariationSettings": "'FILL' 1"}}>
                    {"verified"}
                  </MaterialIcon>
                  {"\n          100% Handcrafted\n        "}
                </span>
                {"\n"}
                <span className="bg-tertiary-fixed text-on-tertiary-fixed px-2.5 py-1 rounded-full font-label-sm font-bold shadow-sm">
                  {"\n          GI Tagged\n        "}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <div className="absolute top-3 right-3">
                {"\n"}
                <button aria-label="Save to Wishlist" className="w-10 h-10 rounded-full bg-surface/90 backdrop-blur-md flex items-center justify-center text-secondary active:scale-90 transition-all shadow-sm" id="save-hero-btn" type="button">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[20px]" id="hero-heart-icon">
                    {"favorite_border"}
                  </MaterialIcon>
                  {"\n"}
                </button>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/60 via-black/20 to-transparent flex items-center justify-between text-white">
                {"\n"}
                <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full text-xs font-medium">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[14px]">
                    {"photo_camera"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="">
                    {"1 / 4 Photos"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full text-xs font-medium">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[14px]">
                    {"zoom_in"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="">
                    {"Pinch to inspect stitching"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="flex items-center gap-2 mt-space-sm overflow-x-auto pb-1">
              {"\n"}
              <button className="relative w-14 h-14 rounded-xl overflow-hidden shadow-sm shrink-0 outline-none" type="button">
                {"\n"}
                <ImageWithFallback alt=" Kolhapuri top view thumbnail" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida/AEtjO1WPQMh7Jkc8-cmiSGpptH2TWrhZqDR7VsAOrUcq-D93LFtk2uvxxitrD2jJfVKBJmMTC-I4KSWjOzQVnlcI5utMaeW1SuKcfzXzzCfoBOIFDIM34rVJydNCCNsJen5VLPfoUYMcbenlbl_8lg8B6jgp_h5v-cHC8i8w3tokeM0auNMKVtAxKm4ESkKSOmzEGW_P_e3ZhCmycJLAP5o8eOnnYFCfm7xyqBZron6xroI5yfkdsqKIQIMlSQ" />
                {"\n"}
                <div className="absolute inset-0 bg-primary/20" />
                {"\n"}
              </button>
              {"\n"}
              <div className="w-14 h-14 rounded-xl overflow-hidden bg-surface-container shrink-0 opacity-80 flex items-center justify-center">
                {"\n"}
                <ImageWithFallback className="w-full h-full object-cover" data-alt="Close up view of artisanal vegetable-tanned leather sole showing intricate waxed thread saddle-stitching on natural tan cowhide leather, warm studio light." src="https://lh3.googleusercontent.com/aida/ALJJyrCdKeO2MtWpes4HMRlMj1OFFD0iD0iGgrL6T_G29G_R3wFCWrlxyEb37YNbsoxANClPX_XPNA8Hdu0gRDkViakVuGkURMvV5I4G0a2lJUlS7XEd-KWHwam2AGrNogdsJTXnoNOg-zTVQcBHtrPk_XkVQsVAq1ap79JdRiXQVUaw8adubvd5xBLo5IHOcKIgU7H_MIJ2JYrHUBIlRzciNDw99k_naGvmHSEf3du5k5cOcBH2Eoo" />
                {"\n"}
              </div>
              {"\n"}
              <div className="w-14 h-14 rounded-xl overflow-hidden bg-surface-container shrink-0 opacity-80 flex items-center justify-center">
                {"\n"}
                <ImageWithFallback className="w-full h-full object-cover" data-alt="Macro detail of colorful braided silk embroidery, metallic beads and threadwork on a traditional rustic leather Kolhapuri mojari toe ring." src="https://lh3.googleusercontent.com/aida/ALJJyrDFZG9XYi3JFF4MBeH-xitAiWvCfcOPIjdoa9dBJxNWJtXA58VgatZ6zThGZhJN8RC-qqZw-2utKyAuVUPnT-zV5foaP8NKuLVwsGLzwUIc2-alKUUcbrGMgKndRnpzMEMCdYiyoHAMKtiJWTJEHPHxboeAwaGqawmYeNTywUiLXy1-ldaNoBVNUPrEg8zMkJWOXET38nxQ1F259gFZrTFgPrcdQNvUKsyTBEPnocLW8Aqysw" />
                {"\n"}
              </div>
              {"\n"}
              <div className="w-14 h-14 rounded-xl overflow-hidden bg-surface-container shrink-0 opacity-80 flex items-center justify-center">
                {"\n"}
                <ImageWithFallback className="w-full h-full object-cover" data-alt="Side profile of hand-carved curved leather arch footwear resting on a weaver's handloom workshop floor with natural light." src="https://lh3.googleusercontent.com/aida/ALJJyrCVfw0NAfpxqh7Yvw7y4y0M3XuCWB6HhB0-WP3N5BBvoytmLOZlZQeo5T7hQba7WCmX9pCHmT_VAABrSFpUi1a1bG7r8DyYjMpG72-AZskUQdT1UHcfOQoL3Sovvg6OnI3NTRRqqsZGbfwQVntVdR2rVpm9Q16_NHO59iGEqk1jEvaGpfnLZmrP3ouDjXOpCvVkukrnn2bClnMiNM3_2vhzUu6fwS20BWz2QpHxQKa1Oy5HoW4" />
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="desktop-leather-summary px-margin-mobile mt-space-md">
            {"\n"}
            <div className="bg-surface-container-lowest rounded-2xl p-card-padding shadow-sm space-y-space-sm">
              {"\n"}
              <div className="flex items-center justify-between gap-2">
                {"\n"}
                <span className="font-label-sm uppercase tracking-widest text-primary font-bold">
                  {"Heritage Footwear · Athani"}
                </span>
                {"\n"}
                <span className="bg-tertiary/10 text-tertiary font-label-sm font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                  {"\n"}
                  <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
                  {" In Stock (4 Left)\n        "}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <div>
                {"\n"}
                <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface font-extrabold tracking-tight">
                  {"Traditional Leather Slippers"}
                </h2>
                {"\n"}
                <p className="font-body-sm text-secondary mt-0.5">
                  {"Authentic Hand-embroidered Kolhapuri Mojari"}
                </p>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="flex items-center gap-3 pt-1">
                {"\n"}
                <div className="flex items-center gap-1 bg-surface-container px-2.5 py-1 rounded-lg">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[18px] text-primary" style={{"fontVariationSettings": "'FILL' 1"}}>
                    {"star"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="font-label-md text-on-surface font-bold">
                    {"5.0"}
                  </span>
                  {"\n"}
                  <span className="font-body-sm text-secondary">
                    {"(38 reviews)"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <span className="text-outline-variant font-label-md">
                  {"·"}
                </span>
                {"\n"}
                <div className="flex items-center gap-1 font-label-md text-tertiary font-bold">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[16px]">
                    {"verified"}
                  </MaterialIcon>
                  {"\n          Certified GI Origin\n        "}
                </div>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="bg-surface-container-low rounded-xl p-space-sm mt-space-xs space-y-1">
                {"\n"}
                <div className="flex items-baseline gap-2.5">
                  {"\n"}
                  <span className="font-headline-xl-mobile text-headline-xl-mobile text-primary font-extrabold">
                    {"₹1,299"}
                  </span>
                  {"\n"}
                  <span className="font-body-lg text-secondary line-through decoration-secondary/60">
                    {"₹1,850"}
                  </span>
                  {"\n"}
                  <span className="bg-primary text-on-primary font-label-sm font-bold px-2 py-0.5 rounded-md">
                    {"30% OFF"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <div className="flex items-center gap-1.5 font-label-sm text-tertiary pt-0.5">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[16px]">
                    {"volunteer_activism"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="">
                    {"100% Direct to Artisan · Zero Middleman Markup"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <p className="font-body-sm text-on-surface-variant flex items-center gap-1 pt-0.5">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[16px] text-tertiary">
                    {"local_shipping"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="">
                    {"Free express delivery across India in 3-5 business days"}
                  </span>
                  {"\n"}
                </p>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="desktop-leather-maker px-margin-mobile mt-space-md">
            {"\n"}
            <div className="bg-surface-container-high rounded-2xl p-card-padding shadow-sm space-y-3">
              {"\n"}
              <div className="flex items-center justify-between">
                {"\n"}
                <div className="flex items-center gap-3 min-w-0">
                  {"\n"}
                  <div className="relative w-13 h-13 rounded-full overflow-hidden shrink-0 shadow-sm">
                    {"\n"}
                    <ImageWithFallback className="w-13 h-13 object-cover" data-alt="Portrait of an Indian master cobbler craftsman Ravi Kumar wearing a warm saffron headwrap with wise eyes smiling gently in his leather workshop with tools." src="https://lh3.googleusercontent.com/aida/ALJJyrAjNQqO20yyglxixCe3LjERX7TlGPK_CB5c8S8vh34w4pbsRFYy8zKuSV4BVEMkxPMht3azEd4o6FFxIqYmM6mOLo3_vXLnppZMx7Jiou1A6wHgGFxiIdRTORFa4MhRAUtaTRZxuaw7Mx-OL4dNEWkgL7S-vZ6B7zduG8C5RTA5BNe0wxEp9kK7jUGMWwZrsLV74AZwastqg_G-eQaLaRqSij0Tmga1WOB_NxwLSa22F1bwMuY" />
                    {"\n"}
                    <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-tertiary rounded-full" />
                    {"\n"}
                  </div>
                  {"\n"}
                  <div className="min-w-0">
                    {"\n"}
                    <div className="flex items-center gap-1.5">
                      {"\n"}
                      <h3 className="font-label-lg text-on-surface truncate">
                        {"Master Ravi Kumar"}
                      </h3>
                      {"\n"}
                      <MaterialIcon className="material-symbols-outlined text-primary text-[16px]" style={{"fontVariationSettings": "'FILL' 1"}}>
                        {"verified"}
                      </MaterialIcon>
                      {"\n"}
                    </div>
                    {"\n"}
                    <p className="font-body-sm text-on-surface-variant truncate">
                      {"Master Leather Craftsman · Athani, Karnataka"}
                    </p>
                    {"\n"}
                    <p className="font-label-sm text-tertiary font-medium mt-0.5">
                      {"3rd Generation Heritage Guild"}
                    </p>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <a className="w-full py-2.5 px-4 bg-surface-container-lowest hover:bg-surface-container rounded-xl flex items-center justify-between active:scale-[0.99] transition-all shadow-sm" href="#artisan-profile" id="btn-view-artisan">
                {"\n"}
                <div className="flex items-center gap-2">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-primary text-[20px]">
                    {"storefront"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="font-label-md text-on-surface font-bold">
                    {"View Artisan Story & Workshop"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-primary text-[18px]">
                  {"arrow_forward"}
                </MaterialIcon>
                {"\n"}
              </a>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="desktop-leather-sizes px-margin-mobile mt-space-md">
            {"\n"}
            <div className="bg-surface-container-lowest rounded-2xl p-card-padding shadow-sm space-y-space-sm">
              {"\n"}
              <div className="flex items-center justify-between">
                {"\n"}
                <span className="font-label-lg text-on-surface">
                  {"Select UK/India Size"}
                </span>
                {"\n"}
                <button className="font-label-md text-primary hover:underline flex items-center gap-1" type="button">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[16px]">
                    {"straighten"}
                  </MaterialIcon>
                  {"\n          Size Guide\n        "}
                </button>
                {"\n"}
              </div>
              {"\n"}
              <div className="grid grid-cols-5 gap-2" id="size-selector">
                {"\n"}
                <button className="size-pill py-2.5 rounded-xl bg-surface-container font-label-md text-on-surface text-center transition-all active:scale-95" data-size="6" type="button">
                  {"6"}
                </button>
                {"\n"}
                <button className="size-pill py-2.5 rounded-xl bg-surface-container font-label-md text-on-surface text-center transition-all active:scale-95" data-size="7" type="button">
                  {"7"}
                </button>
                {"\n"}
                <button className="size-pill py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-center shadow-sm font-bold active:scale-95" data-size="8" type="button">
                  {"8"}
                </button>
                {"\n"}
                <button className="size-pill py-2.5 rounded-xl bg-surface-container font-label-md text-on-surface text-center transition-all active:scale-95" data-size="9" type="button">
                  {"9"}
                </button>
                {"\n"}
                <button className="size-pill py-2.5 rounded-xl bg-surface-container font-label-md text-on-surface text-center transition-all active:scale-95" data-size="10" type="button">
                  {"10"}
                </button>
                {"\n"}
              </div>
              {"\n"}
              <p className="font-body-sm text-secondary">
                {"Tip: Kolhapuri leather softens and gently molds to your feet within 3 wears."}
              </p>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="desktop-leather-about px-margin-mobile mt-space-md">
            {"\n"}
            <div className="bg-surface-container-lowest rounded-2xl p-card-padding shadow-sm space-y-space-sm">
              {"\n"}
              <div className="flex items-center gap-2">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-primary text-[22px]">
                  {"info"}
                </MaterialIcon>
                {"\n"}
                <h3 className="font-headline-sm text-on-surface font-bold">
                  {"About this Product"}
                </h3>
                {"\n"}
              </div>
              {"\n"}
              <p className="font-body-md text-on-surface-variant leading-relaxed">
                {"\n        Crafted entirely by hand using age-old tanning techniques, these authentic Kolhapuri Mojari slippers marry royal Deccan tradition with daily ergonomic comfort. Features the signature raised open toe ring, intricate thread braiding, and an organically arched sole made of naturally treated cowhide.\n      "}
              </p>
              {"\n"}
              {"\n"}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                {"\n"}
                <div className="p-2.5 rounded-xl bg-surface-container-low flex items-start gap-2">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-primary text-[20px] shrink-0 mt-0.5">
                    {"spa"}
                  </MaterialIcon>
                  {"\n"}
                  <div>
                    {"\n"}
                    <p className="font-label-sm text-on-surface font-bold">
                      {"100% Organic"}
                    </p>
                    {"\n"}
                    <p className="font-body-sm text-secondary">
                      {"Bark & seed dyes"}
                    </p>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
                <div className="p-2.5 rounded-xl bg-surface-container-low flex items-start gap-2">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-primary text-[20px] shrink-0 mt-0.5">
                    {"air"}
                  </MaterialIcon>
                  {"\n"}
                  <div>
                    {"\n"}
                    <p className="font-label-sm text-on-surface font-bold">
                      {"Breathable"}
                    </p>
                    {"\n"}
                    <p className="font-body-sm text-secondary">
                      {"Moisture-wicking base"}
                    </p>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
                <div className="p-2.5 rounded-xl bg-surface-container-low flex items-start gap-2">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-primary text-[20px] shrink-0 mt-0.5">
                    {"do_not_step"}
                  </MaterialIcon>
                  {"\n"}
                  <div>
                    {"\n"}
                    <p className="font-label-sm text-on-surface font-bold">
                      {"Anti-Fatigue"}
                    </p>
                    {"\n"}
                    <p className="font-body-sm text-secondary">
                      {"Cushioned dual soles"}
                    </p>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
                <div className="p-2.5 rounded-xl bg-surface-container-low flex items-start gap-2">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-primary text-[20px] shrink-0 mt-0.5">
                    {"celebration"}
                  </MaterialIcon>
                  {"\n"}
                  <div>
                    {"\n"}
                    <p className="font-label-sm text-on-surface font-bold">
                      {"Versatile"}
                    </p>
                    {"\n"}
                    <p className="font-body-sm text-secondary">
                      {"Festive & casual use"}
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
          </div>
          {"\n"}
          {"\n"}
          <div className="desktop-leather-story px-margin-mobile mt-space-md">
            {"\n"}
            <div className="bg-surface-container rounded-2xl p-card-padding shadow-sm space-y-3">
              {"\n"}
              <div className="flex items-center justify-between">
                {"\n"}
                <div className="flex items-center gap-2">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-tertiary text-[22px]">
                    {"history_edu"}
                  </MaterialIcon>
                  {"\n"}
                  <h3 className="font-headline-sm text-on-surface font-bold">
                    {"The Athani Heritage Story"}
                  </h3>
                  {"\n"}
                </div>
                {"\n"}
                <span className="font-label-sm text-secondary bg-surface-container-highest px-2 py-0.5 rounded-full">
                  {"300 Yrs Tradition"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <p className="font-body-md text-on-surface-variant leading-relaxed">
                {"\n        Athani town on the Karnataka-Maharashtra border is historically renowned for crafting durable, feather-light Kolhapuris for Maratha warriors. Master Ravi hand-punches each puncture hole using ancient iron bodkins, running natural bee-waxed cotton twine that never snaps under wet monsoon weather.\n      "}
              </p>
              {"\n"}
              {"\n"}
              <div className="relative w-full h-44 rounded-xl overflow-hidden shadow-sm">
                {"\n"}
                <ImageWithFallback className="w-full h-full object-cover" data-alt="Traditional workshop interior of an Indian leather artisan in Athani with wooden pounding blocks, natural acacia bark dyes in clay pots, and handcrafted leather sandals in progress." src="https://lh3.googleusercontent.com/aida/ALJJyrDsWvELHjqZpAF0J-oMEIaddfL7X9Y9aWLf4RJsRe9u6tj-rq_7igBc_cFuQAR7RywST0W9-elyAkl6gb0dmFz9PSrqN5-E9UsYYAVor3-ED3uU1h2Fq1G7cXIc8qrsCj41GJs7LGUrpCi46-lUuWYDbV61m7yDs8OLTej2LqjLOPW2vxqNsbbeHw6cfVV20xUTtXxqw43HYDLUkuri2BRj986oDPvIrq_t3QTAPMRooBs0Qg" />
                {"\n"}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-end p-3">
                  {"\n"}
                  <div className="flex items-center gap-2 text-white">
                    {"\n"}
                    <span className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-on-primary shadow-sm">
                      {"\n"}
                      <MaterialIcon className="material-symbols-outlined text-[18px]">
                        {"play_circle"}
                      </MaterialIcon>
                      {"\n"}
                    </span>
                    {"\n"}
                    <div>
                      {"\n"}
                      <p className="font-label-sm font-bold">
                        {"Watch: Sole Stitching Technique"}
                      </p>
                      {"\n"}
                      <p className="text-xs opacity-90">
                        {"Recorded in Athani Studio (0:45 min)"}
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
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="desktop-leather-specs px-margin-mobile mt-space-md">
            {"\n"}
            <div className="bg-surface-container-lowest rounded-2xl p-card-padding shadow-sm space-y-space-sm">
              {"\n"}
              <h3 className="font-headline-sm text-on-surface font-bold">
                {"Materials & Specifications"}
              </h3>
              {"\n"}
              <div className="divide-y divide-transparent space-y-2">
                {"\n"}
                <div className="flex justify-between py-1.5 font-body-sm">
                  {"\n"}
                  <span className="text-secondary font-medium">
                    {"Upper Material"}
                  </span>
                  {"\n"}
                  <span className="text-on-surface font-bold text-right">
                    {"Vegetable-Tanned Buffalo Hide"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <div className="flex justify-between py-1.5 font-body-sm">
                  {"\n"}
                  <span className="text-secondary font-medium">
                    {"Embroidery"}
                  </span>
                  {"\n"}
                  <span className="text-on-surface font-bold text-right">
                    {"Hand-spun Zari & Cotton Silk Cord"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <div className="flex justify-between py-1.5 font-body-sm">
                  {"\n"}
                  <span className="text-secondary font-medium">
                    {"Sole Composition"}
                  </span>
                  {"\n"}
                  <span className="text-on-surface font-bold text-right">
                    {"Dual-Layer Hard Pressed Leather"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <div className="flex justify-between py-1.5 font-body-sm">
                  {"\n"}
                  <span className="text-secondary font-medium">
                    {"Dye Process"}
                  </span>
                  {"\n"}
                  <span className="text-on-surface font-bold text-right">
                    {"100% Babool Bark & Myrobalan Nut"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <div className="flex justify-between py-1.5 font-body-sm">
                  {"\n"}
                  <span className="text-secondary font-medium">
                    {"Geographical Origin"}
                  </span>
                  {"\n"}
                  <span className="text-on-surface font-bold text-right">
                    {"Athani Rural Cluster, Belagavi"}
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
          <div className="desktop-leather-impact px-margin-mobile mt-space-md mb-28">
            {"\n"}
            <div className="bg-tertiary/10 rounded-2xl p-card-padding flex items-start gap-3">
              {"\n"}
              <div className="w-10 h-10 rounded-full bg-tertiary flex items-center justify-center text-on-tertiary shrink-0 mt-0.5">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[20px]">
                  {"nature_people"}
                </MaterialIcon>
                {"\n"}
              </div>
              {"\n"}
              <div>
                {"\n"}
                <h4 className="font-label-lg text-tertiary">
                  {"Direct Ethical Impact"}
                </h4>
                {"\n"}
                <p className="font-body-sm text-on-surface-variant mt-0.5">
                  {"\n          ₹980 of your ₹1,299 purchase goes directly into Ravi Kumar's verified rural artisan bank account. The remaining ₹319 covers sustainable packaging, doorstep logistics, and safe transit insurance.\n        "}
                </p>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="desktop-leather-actions fixed bottom-0 inset-x-0 z-40 bg-surface/95 backdrop-blur-xl border-t-0 shadow-[0_-8px_24px_rgba(44,24,16,0.08)] px-margin-mobile py-space-sm pb-safe">
            {"\n"}
            <div className="flex items-center gap-space-sm max-w-md mx-auto">
              {"\n"}
              {"\n"}
              <button aria-label="Add to Wishlist" className="w-13 h-13 rounded-xl bg-surface-container flex items-center justify-center text-on-surface active:scale-90 transition-all shrink-0" id="bottom-wishlist-btn" type="button">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[22px]" id="bottom-heart-icon">
                  {"favorite_border"}
                </MaterialIcon>
                {"\n"}
              </button>
              {"\n"}
              {"\n"}
              <button className="flex-1 h-13 px-4 rounded-xl bg-surface-container-lowest text-primary font-label-lg flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-transform" id="add-to-cart-btn" type="button">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[20px]">
                  {"shopping_bag"}
                </MaterialIcon>
                {"\n"}
                <span className="">
                  {"Add to Cart"}
                </span>
                {"\n"}
              </button>
              {"\n"}
              {"\n"}
              <button className="flex-1 h-13 px-4 rounded-xl bg-primary text-on-primary font-label-lg flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-transform" id="buy-now-btn" type="button">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[20px]">
                  {"bolt"}
                </MaterialIcon>
                {"\n"}
                <span className="">
                  {"Buy Now"}
                </span>
                {"\n"}
              </button>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="fixed top-20 inset-x-0 mx-auto w-11/12 max-w-xs bg-inverse-surface text-inverse-on-surface py-2.5 px-4 rounded-xl shadow-lg flex items-center gap-2 transform -translate-y-12 opacity-0 pointer-events-none transition-all duration-300 z-50" id="toast-message">
            {"\n"}
            <MaterialIcon className="material-symbols-outlined text-tertiary-fixed text-[20px]" id="toast-icon">
              {"check_circle"}
            </MaterialIcon>
            {"\n"}
            <span className="font-body-sm font-semibold truncate" id="toast-text">
              {"Added to cart successfully!"}
            </span>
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


