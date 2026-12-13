import { StitchScreen } from "../../layouts/StitchScreen";
import { MaterialIcon } from "../../components/MaterialIcon";
import { ImageWithFallback } from "../../components/ImageWithFallback";
import craftbridgeLogo from "../../assets/craftbridge-logo.jpeg";

export default function ArtisanStoryPage() {
  return (
    <StitchScreen id="artisan-story" bodyClassName="bg-surface font-body-md text-body-md text-on-surface flex flex-col min-h-[884px] selection:bg-secondary-container">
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
        <div className="flex flex-col w-full">
          {"\n"}
          {"\n"}
          <div className="px-margin-mobile pt-space-sm pb-space-xs">
            {"\n"}
            <div className="bg-surface-container-low rounded-xl p-space-sm flex items-center justify-between shadow-sm">
              {"\n"}
              <div className="flex items-center gap-space-sm min-w-0">
                {"\n"}
                <button aria-label="Listen to artisan audio story in Kannada or English" className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 shadow-sm active:scale-95 transition-transform" id="voiceListenBtn" type="button">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[20px]" id="audioIcon">
                    {"volume_up"}
                  </MaterialIcon>
                  {"\n"}
                </button>
                {"\n"}
                <div className="min-w-0">
                  {"\n"}
                  <p className="font-label-sm text-label-sm text-primary uppercase tracking-wider">
                    {"Voice Craft Story"}
                  </p>
                  {"\n"}
                  <p className="font-body-sm text-body-sm text-on-surface truncate" id="voiceStatus">
                    {"Listen to Ravi's craft narration"}
                  </p>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              <span className="px-2 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm shrink-0">
                {"\n        Kannada • Eng\n      "}
              </span>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="px-margin-mobile py-space-sm">
            {"\n"}
            <div className="bg-surface-container rounded-xl p-space-md shadow-sm relative overflow-hidden">
              {"\n"}
              {"\n"}
              <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-secondary-container/30 pointer-events-none blur-xl" />
              {"\n"}
              <div className="flex items-start gap-space-md relative z-10">
                {"\n"}
                {"\n"}
                <div className="relative shrink-0">
                  {"\n"}
                  <ImageWithFallback className="w-20 h-20 rounded-xl object-cover shadow-sm" data-alt="Warm intimate environmental portrait of artisan Ravi Kumar in his rustic workshop in Athani Karnataka. He wears a modest handspun kurta, smiling warmly with weathered hands resting on an authentic hand-carved wooden cobbler bench with leathercraft tools and soft sunlight pouring from an old window. Terracotta and earth tones." src="https://lh3.googleusercontent.com/aida/ALJJyrBdFSgZgzcHhZZMIiw_3WE2lzEqmdUXa8h2ysGPq027rJ3X80YCCpqKfzHiphqTbLS59EZwiV80ekuZUUm9TGVpfyLtZ9lwY-vtR50_2nbJyeMPhva1HW-a6mihnKIUwZpqvmdihyupA1MG-n_-7vFeDHU-UsOrpz5vCr8eWTLBBqgl9H3HCGVcyyxiz_t0oXmhuFnVlKyEH9SGH6LHHfCr65924tpECjv6SZroLvTd6zxOIZk" />
                  {"\n"}
                  <div className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-tertiary text-on-tertiary flex items-center justify-center shadow-sm" title="Verified Master Artisan">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[16px]">
                      {"verified"}
                    </MaterialIcon>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
                {"\n"}
                <div className="flex-1 min-w-0">
                  {"\n"}
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm mb-1">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[12px]">
                      {"workspace_premium"}
                    </MaterialIcon>
                    {"\n"}
                    <span className="">
                      {"Master Artisan"}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                  <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface truncate">
                    {"Ravi Kumar"}
                  </h2>
                  {"\n"}
                  <p className="font-body-sm text-body-sm text-secondary font-medium truncate">
                    {"Traditional Leather Footwear Master"}
                  </p>
                  {"\n"}
                  <div className="flex items-center gap-1 text-on-surface-variant mt-1">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[16px] text-primary">
                      {"location_on"}
                    </MaterialIcon>
                    {"\n"}
                    <span className="font-body-sm text-body-sm truncate">
                      {"Athani, Belagavi, Karnataka"}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="grid grid-cols-2 gap-space-xs mt-space-md pt-space-sm bg-surface-container-lowest/80 rounded-lg p-space-sm shadow-sm">
                {"\n"}
                <div className="flex items-center gap-space-xs min-w-0">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-primary text-[20px] shrink-0" style={{"fontVariationSettings": "'FILL' 1"}}>
                    {"star"}
                  </MaterialIcon>
                  {"\n"}
                  <div className="min-w-0">
                    {"\n"}
                    <div className="font-label-md text-label-md text-on-surface font-bold">
                      {"4.9 ★ "}
                      <span className="font-body-sm text-on-surface-variant font-normal">
                        {"(142)"}
                      </span>
                    </div>
                    {"\n"}
                    <div className="font-label-sm text-label-sm text-on-surface-variant truncate">
                      {"Buyer Satisfaction"}
                    </div>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
                <div className="flex items-center gap-space-xs min-w-0">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-tertiary text-[20px] shrink-0">
                    {"verified_user"}
                  </MaterialIcon>
                  {"\n"}
                  <div className="min-w-0">
                    {"\n"}
                    <div className="font-label-md text-label-md text-on-surface font-bold truncate">
                      {"GI Tagged"}
                    </div>
                    {"\n"}
                    <div className="font-label-sm text-label-sm text-on-surface-variant truncate">
                      {"Certified Craftsperson"}
                    </div>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="grid grid-cols-2 gap-space-sm mt-space-md">
                {"\n"}
                <a className="h-[52px] px-3 bg-primary text-on-primary rounded-xl font-label-lg text-label-lg flex items-center justify-center gap-2 shadow-sm active:scale-95 transition-all text-center" href="https://wa.me/?text=Hello%20Ravi%20ji,%20I%20saw%20your%20handcrafted%20leather%20craft%20on%20Craftora">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[20px]">
                    {"chat"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="truncate">
                    {"Contact Artisan"}
                  </span>
                  {"\n"}
                </a>
                {"\n"}
                <button className="h-[52px] px-3 bg-surface-container-lowest text-on-surface rounded-xl font-label-lg text-label-lg flex items-center justify-center gap-2 shadow-sm active:scale-95 transition-all text-center" type="button">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[20px] text-secondary">
                    {"inventory_2"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="truncate">
                    {"Custom Bulk Order"}
                  </span>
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
          <div className="px-margin-mobile py-space-xs">
            {"\n"}
            <h3 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider mb-space-xs">
              {"Artisan Workshop Metrics"}
            </h3>
            {"\n"}
            <div className="grid grid-cols-2 gap-space-xs">
              {"\n"}
              <div className="bg-surface-container-low p-space-sm rounded-xl shadow-sm flex flex-col justify-between">
                {"\n"}
                <div className="flex items-center justify-between text-secondary mb-1">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[20px]">
                    {"history_edu"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="font-label-sm text-label-sm px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant">
                    {"Legacy"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <div className="font-headline-sm text-headline-sm text-on-surface">
                  {"12+ Years"}
                </div>
                {"\n"}
                <div className="font-body-sm text-body-sm text-on-surface-variant">
                  {"Direct Cobbling Experience"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              <div className="bg-surface-container-low p-space-sm rounded-xl shadow-sm flex flex-col justify-between">
                {"\n"}
                <div className="flex items-center justify-between text-tertiary mb-1">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[20px]">
                    {"groups"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="font-label-sm text-label-sm px-1.5 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed">
                    {"Community"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <div className="font-headline-sm text-headline-sm text-on-surface">
                  {"8 Women"}
                </div>
                {"\n"}
                <div className="font-body-sm text-body-sm text-on-surface-variant">
                  {"Trained Village Craftswomen"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              <div className="bg-surface-container-low p-space-sm rounded-xl shadow-sm flex flex-col justify-between">
                {"\n"}
                <div className="flex items-center justify-between text-primary mb-1">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[20px]">
                    {"handyman"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="font-label-sm text-label-sm px-1.5 py-0.5 rounded bg-secondary-container text-on-secondary-container">
                    {"Output"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <div className="font-headline-sm text-headline-sm text-on-surface">
                  {"80 Pairs / mo"}
                </div>
                {"\n"}
                <div className="font-body-sm text-body-sm text-on-surface-variant">
                  {"Pure Hand-braided Capacity"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              <div className="bg-surface-container-low p-space-sm rounded-xl shadow-sm flex flex-col justify-between">
                {"\n"}
                <div className="flex items-center justify-between text-secondary mb-1">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[20px]">
                    {"local_shipping"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="font-label-sm text-label-sm px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant">
                    {"Speed"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <div className="font-headline-sm text-headline-sm text-on-surface">
                  {"3–4 Days"}
                </div>
                {"\n"}
                <div className="font-body-sm text-body-sm text-on-surface-variant">
                  {"Average Workshop Dispatch"}
                </div>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="px-margin-mobile py-space-sm">
            {"\n"}
            <div className="bg-surface-container rounded-xl p-space-md shadow-sm relative overflow-hidden">
              {"\n"}
              <div className="flex items-center gap-space-xs mb-space-sm">
                {"\n"}
                <span className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[18px]">
                    {"auto_stories"}
                  </MaterialIcon>
                  {"\n"}
                </span>
                {"\n"}
                <div>
                  {"\n"}
                  <h3 className="font-headline-sm text-headline-sm text-on-surface">
                    {"Ravi's Heritage & Craft Journey"}
                  </h3>
                  {"\n"}
                  <p className="font-label-sm text-label-sm text-primary">
                    {"3 Generations of Natural Tanned Leathercraft"}
                  </p>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                {"\n        Carrying forward a three-generation legacy of genuine Kolhapuri leather crafting in rural Karnataka. Every pair is cut by hand from ethically sourced, chemical-free vegetable-tanned leather, hand-braided, and hammered on polished stone blocks.\n      "}
              </p>
              {"\n"}
              <div className="mt-space-sm p-space-sm rounded-lg bg-surface-container-lowest/90 shadow-sm flex items-start gap-space-sm">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-tertiary text-[22px] shrink-0 mt-0.5">
                  {"spa"}
                </MaterialIcon>
                {"\n"}
                <p className="font-body-sm text-body-sm text-on-surface">
                  {"\n"}
                  <strong className="font-semibold text-tertiary">
                    {"Eco-Conscious Promise:"}
                  </strong>
                  {" Scented with natural babool bark extracts, stitched with cotton and silk chords, ensuring 100% biodegradable artisan footwear.\n        "}
                </p>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="grid grid-cols-2 gap-space-xs mt-space-md">
                {"\n"}
                <ImageWithFallback className="w-full h-28 rounded-lg object-cover shadow-sm" data-alt="Close-up photograph of artisan hands hand-stitching vegetable tanned leather Kolhapuri mojari with braided threads on a rustic wooden bench. Warm atmospheric workshop setting with terracotta tools." src="https://lh3.googleusercontent.com/aida/ALJJyrD3lEWwqTfOPfsMNs0WqttWfgm3m3oEJ8lR36uYrknpFNfjYE8tYPjZKKKLiqR8f4GvZ48OoHPeF-ih5dNfkf_rW5Yce1_iWWLbFy5ZpNL8Hjq7fZ4VVC-_AECXu645g1fdIeUmqU35NqsvyuGBOifNB2WBkSVeTQqwEDtOS2dgpVSzskiAc0cQR32CPjs47GANcQmkuOls3Oe5i_wX1DFo6UswQp7EMXBqa-HcXNX9z2Bm_w" />
                {"\n"}
                <ImageWithFallback className="w-full h-28 rounded-lg object-cover shadow-sm" data-alt="Detailed shot of genuine Kolhapuri slippers lying beside traditional cobbler tools, awls, thread spools, and natural tree bark tan in an artisan studio in Karnataka." src="https://lh3.googleusercontent.com/aida/ALJJyrB6Jidq9Y3O1cEsff1cCsc7_tZOvtlES-YEAWlX5kRlncl2vNbC4WklMN0GhxT9WHgpo6Qk-pDWkJSOf7AupSlC2F3O41CVAC6cExPpZtQgWJ2Bl-r48zV9P4ui2aXFt8XThKTca57GSGf05bkFN6SRcFf5kYsrvw2mc1-FOdlJqBoSmzmQ5Xsz_qRtmaZnwf2yxcYHXjeaozvPPP3xcVa_xy8ZLPxVd3NcmGMpFNZ_xU9q9h8" />
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="px-margin-mobile pt-space-sm pb-space-md">
            {"\n"}
            <div className="flex items-center justify-between mb-space-sm">
              {"\n"}
              <div>
                {"\n"}
                <h3 className="font-headline-sm text-headline-sm text-on-surface">
                  {"Handcrafted Catalog"}
                </h3>
                {"\n"}
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {"4 Exclusive Creations Available"}
                </p>
                {"\n"}
              </div>
              {"\n"}
              <span className="px-2.5 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm">
                {"\n        Ready to Dispatch\n      "}
              </span>
              {"\n"}
            </div>
            {"\n"}
            <div className="desktop-product-grid grid grid-cols-2 gap-space-xs">
              {"\n"}
              {"\n"}
              <div className="bg-surface-container-low rounded-xl p-space-sm shadow-sm flex flex-col justify-between relative group">
                {"\n"}
                <div className="relative w-full aspect-square rounded-lg overflow-hidden mb-space-xs bg-surface-container">
                  {"\n"}
                  <ImageWithFallback className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" data-alt="Macro close-up photograph of genuine handcrafted traditional Kolhapuri Mojari leather sandals with intricate colorful thread embroidery, brass metallic sequins, toe-ring loop, and soft vegetable tanned leather sole resting on rustic weathered timber workshop table. Warm natural sunlight." src="https://lh3.googleusercontent.com/aida/ALJJyrCPPAU3nJc5z0qqA0ITkM4ynDts4BfCntRkkmxicMLByDVTrU_TGgNHelypj9elzHR7Hi6a7wqL1wrOdSZM8yVDDcA6mvMqTn1tYbYAphQqcqvDbi4QotJYI5amX7ZFL860krqNN3RpEy3uTITbyk0prK5GpC0qIsID3_JVylINzVHR0qWvd5QRQzbgZGU0YFC_DzJ61T-bCPwRvdL0a3WC86r0HPNpaKIizaIcjiO_zDWuVQ" />
                  {"\n"}
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-primary text-on-primary font-label-sm text-label-sm shadow-sm">
                    {"\n            Featured\n          "}
                  </span>
                  {"\n"}
                  <button aria-label="Favorite product" className="absolute top-2 right-2 w-8 h-8 rounded-full bg-surface-container-lowest/80 text-on-surface flex items-center justify-center active:scale-90 transition-transform" type="button">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[18px]">
                      {"favorite"}
                    </MaterialIcon>
                    {"\n"}
                  </button>
                  {"\n"}
                </div>
                {"\n"}
                <div>
                  {"\n"}
                  <h4 className="font-label-lg text-label-lg text-on-surface truncate">
                    {"Traditional Mojari"}
                  </h4>
                  {"\n"}
                  <p className="font-body-sm text-body-sm text-secondary truncate">
                    {"Braided Toe-ring Slip-on"}
                  </p>
                  {"\n"}
                  <div className="flex items-baseline gap-1 mt-1">
                    {"\n"}
                    <span className="font-headline-sm text-headline-sm text-primary font-bold">
                      {"₹1,299"}
                    </span>
                    {"\n"}
                    <span className="font-body-sm text-body-sm text-on-surface-variant line-through">
                      {"₹1,800"}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
                <button className="w-full mt-2 py-2 bg-secondary-container text-on-secondary-container font-label-md text-label-md rounded-lg flex items-center justify-center gap-1 active:scale-95 transition-all shadow-sm" type="button">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[16px]">
                    {"shopping_bag"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="">
                    {"Order"}
                  </span>
                  {"\n"}
                </button>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="bg-surface-container-low rounded-xl p-space-sm shadow-sm flex flex-col justify-between relative group">
                {"\n"}
                <div className="relative w-full aspect-square rounded-lg overflow-hidden mb-space-xs bg-surface-container">
                  {"\n"}
                  <ImageWithFallback className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" data-alt="Studio photograph of authentic hand-stitched tan leather slip-on loafers created with traditional Indian tanning technique, clean minimalist edge finish and cushioned natural sole on warm beige handmade paper background." src="https://lh3.googleusercontent.com/aida/ALJJyrB0yIT7U16qZqUrR42heDb_ryO16eJfCPGHb-5Xb057kS3Zwpa05auqbDvuTqKqvb2C4du57xfJxL5M68vlGJOi7dL3Hk2tkIZ0Ly3tLPqBMIdB2-EvWwemLVpeXKsNOjOB9yHDmjIASg8pvGeUPJos0MZR6e9C1o7DoVnBm7y9uhXaZB7amvLXbm4aI0hivn91MVzRSRD1NSU86y6z9MaE2lbdwO4zappMWfBvC4NNvO1xrZM" />
                  {"\n"}
                  <button aria-label="Favorite product" className="absolute top-2 right-2 w-8 h-8 rounded-full bg-surface-container-lowest/80 text-on-surface flex items-center justify-center active:scale-90 transition-transform" type="button">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[18px]">
                      {"favorite"}
                    </MaterialIcon>
                    {"\n"}
                  </button>
                  {"\n"}
                </div>
                {"\n"}
                <div>
                  {"\n"}
                  <h4 className="font-label-lg text-label-lg text-on-surface truncate">
                    {"Hand-stitched Slip-ons"}
                  </h4>
                  {"\n"}
                  <p className="font-body-sm text-body-sm text-secondary truncate">
                    {"Vegetable Tanned Leather"}
                  </p>
                  {"\n"}
                  <div className="flex items-baseline gap-1 mt-1">
                    {"\n"}
                    <span className="font-headline-sm text-headline-sm text-primary font-bold">
                      {"₹1,450"}
                    </span>
                    {"\n"}
                    <span className="font-body-sm text-body-sm text-on-surface-variant line-through">
                      {"₹1,999"}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
                <button className="w-full mt-2 py-2 bg-secondary-container text-on-secondary-container font-label-md text-label-md rounded-lg flex items-center justify-center gap-1 active:scale-95 transition-all shadow-sm" type="button">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[16px]">
                    {"shopping_bag"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="">
                    {"Order"}
                  </span>
                  {"\n"}
                </button>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="bg-surface-container-low rounded-xl p-space-sm shadow-sm flex flex-col justify-between relative group">
                {"\n"}
                <div className="relative w-full aspect-square rounded-lg overflow-hidden mb-space-xs bg-surface-container">
                  {"\n"}
                  <ImageWithFallback className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" data-alt="High quality overhead photograph of embossed artisan leather daily comfort sandals with traditional Karnataka geometric tooling motif, deep chestnut brown finish on earthen terracotta floor." src="https://lh3.googleusercontent.com/aida/ALJJyrBZECKzpS0hrJQRtalkCUfrn_MzeAJNu8FxH_f7ylSYVOu2-f14GaFeJr99nOPfOqoW3JCjQnGsddtuFMC7PFRga6f-h9yna6ESMXQ_HQy2AN_p_Hdgu4zisqrp5S9tzhjhoUdHPSMD6UCsR7tKS8chM-9wNjhCk_V20DGgbxt29eayt_FaGcl_k1R70KVYn5RpQ-PVDKPMcOnbxRYeWmK4hCKUqpRIDobrLoeGObP2Hf5SE8k" />
                  {"\n"}
                  <button aria-label="Favorite product" className="absolute top-2 right-2 w-8 h-8 rounded-full bg-surface-container-lowest/80 text-on-surface flex items-center justify-center active:scale-90 transition-transform" type="button">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[18px]">
                      {"favorite"}
                    </MaterialIcon>
                    {"\n"}
                  </button>
                  {"\n"}
                </div>
                {"\n"}
                <div>
                  {"\n"}
                  <h4 className="font-label-lg text-label-lg text-on-surface truncate">
                    {"Embossed Daily Sandals"}
                  </h4>
                  {"\n"}
                  <p className="font-body-sm text-body-sm text-secondary truncate">
                    {"Geometric Tooling Pattern"}
                  </p>
                  {"\n"}
                  <div className="flex items-baseline gap-1 mt-1">
                    {"\n"}
                    <span className="font-headline-sm text-headline-sm text-primary font-bold">
                      {"₹999"}
                    </span>
                    {"\n"}
                    <span className="font-body-sm text-body-sm text-on-surface-variant line-through">
                      {"₹1,400"}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
                <button className="w-full mt-2 py-2 bg-secondary-container text-on-secondary-container font-label-md text-label-md rounded-lg flex items-center justify-center gap-1 active:scale-95 transition-all shadow-sm" type="button">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[16px]">
                    {"shopping_bag"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="">
                    {"Order"}
                  </span>
                  {"\n"}
                </button>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="bg-surface-container-low rounded-xl p-space-sm shadow-sm flex flex-col justify-between relative group">
                {"\n"}
                <div className="relative w-full aspect-square rounded-lg overflow-hidden mb-space-xs bg-surface-container">
                  {"\n"}
                  <ImageWithFallback className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" data-alt="Festive Indian jutti craft with detailed zardozi and silk needlework hand-crafted on supple tan leather, captured on a woven craft loom texture with rich warm lighting." src="https://lh3.googleusercontent.com/aida/ALJJyrC-ifAXwxHza2R9O1LUUbuiYhdDDercthVPt0hj3E3lXHYvrSmcN9TRSppa8TqzHWQcaF_89wo-ar1SgYhnr-pcJMHKSblVGN-FR6S7ZojGjwJUL_WkDkZYKy_ssHEc8z5aPt_tWgoTNgGL4dRced5nHUZUZxghKrOZ1Tx3-01oAy_aALZkioNZioplWMfIv2uENFhWSDRKA4Ry9JTl75dMpw2jQoG7OJx4MRQfC-jq1ocfXtc" />
                  {"\n"}
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-tertiary text-on-tertiary font-label-sm text-label-sm shadow-sm">
                    {"\n            Festive\n          "}
                  </span>
                  {"\n"}
                  <button aria-label="Favorite product" className="absolute top-2 right-2 w-8 h-8 rounded-full bg-surface-container-lowest/80 text-on-surface flex items-center justify-center active:scale-90 transition-transform" type="button">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[18px]">
                      {"favorite"}
                    </MaterialIcon>
                    {"\n"}
                  </button>
                  {"\n"}
                </div>
                {"\n"}
                <div>
                  {"\n"}
                  <h4 className="font-label-lg text-label-lg text-on-surface truncate">
                    {"Festivity Embroidered Jutti"}
                  </h4>
                  {"\n"}
                  <p className="font-body-sm text-body-sm text-secondary truncate">
                    {"Silk & Cord Needlework"}
                  </p>
                  {"\n"}
                  <div className="flex items-baseline gap-1 mt-1">
                    {"\n"}
                    <span className="font-headline-sm text-headline-sm text-primary font-bold">
                      {"₹1,650"}
                    </span>
                    {"\n"}
                    <span className="font-body-sm text-body-sm text-on-surface-variant line-through">
                      {"₹2,200"}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
                <button className="w-full mt-2 py-2 bg-secondary-container text-on-secondary-container font-label-md text-label-md rounded-lg flex items-center justify-center gap-1 active:scale-95 transition-all shadow-sm" type="button">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[16px]">
                    {"shopping_bag"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="">
                    {"Order"}
                  </span>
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
          <div className="px-margin-mobile pb-space-md">
            {"\n"}
            <div className="p-space-md rounded-xl bg-surface-container-highest flex flex-col gap-space-sm shadow-sm">
              {"\n"}
              <div className="flex items-start gap-space-sm">
                {"\n"}
                <span className="w-10 h-10 rounded-full bg-secondary text-on-secondary flex items-center justify-center shrink-0">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[20px]">
                    {"handshake"}
                  </MaterialIcon>
                  {"\n"}
                </span>
                {"\n"}
                <div className="flex-1">
                  {"\n"}
                  <h4 className="font-headline-sm text-headline-sm text-on-surface">
                    {"Bulk & Retail Requirements?"}
                  </h4>
                  {"\n"}
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    {"Looking for customized batch orders, store consignments, or wedding trousseau gifting?"}
                  </p>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              <button className="w-full py-3 bg-secondary text-on-secondary rounded-xl font-label-lg text-label-lg flex items-center justify-center gap-2 active:scale-98 transition-all shadow-sm" type="button">
                {"\n"}
                <span className="">
                  {"Post a Buyer Requirement"}
                </span>
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[18px]">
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
          <div className="sticky bottom-0 inset-x-0 bg-surface/95 backdrop-blur-md p-margin-mobile shadow-[0_-4px_16px_rgba(44,24,16,0.06)] z-30">
            {"\n"}
            <div className="flex items-center gap-space-sm">
              {"\n"}
              <a className="flex-1 h-[52px] bg-primary text-on-primary rounded-xl font-label-lg text-label-lg flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all" href="https://wa.me/?text=Hi%20Ravi%20Kumar,%20I%20am%20interested%20in%20your%20handcrafted%20footwear%20collection.">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[20px]">
                  {"forum"}
                </MaterialIcon>
                {"\n"}
                <span className="">
                  {"Message Ravi Kumar"}
                </span>
                {"\n"}
              </a>
              {"\n"}
              {"\n"}
              <button aria-label="Speak directly to translate requirement into Kannada" className="w-[52px] h-[52px] rounded-xl bg-surface-container-high text-primary flex items-center justify-center shrink-0 shadow-sm active:scale-95 transition-transform" id="dockMicBtn" type="button">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[24px]">
                  {"mic"}
                </MaterialIcon>
                {"\n"}
              </button>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="hidden fixed inset-0 bg-on-surface/40 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-margin-mobile transition-all" id="bulkModal">
            {"\n"}
            <div className="bg-surface-container-lowest w-full max-w-lg rounded-t-2xl sm:rounded-2xl p-space-md shadow-xl flex flex-col gap-space-sm">
              {"\n"}
              <div className="flex items-center justify-between pb-space-xs">
                {"\n"}
                <div className="flex items-center gap-2">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-primary text-[24px]">
                    {"inventory"}
                  </MaterialIcon>
                  {"\n"}
                  <h3 className="font-headline-sm text-headline-sm text-on-surface">
                    {"Custom Bulk Order"}
                  </h3>
                  {"\n"}
                </div>
                {"\n"}
                <button className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant" type="button">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[20px]">
                    {"close"}
                  </MaterialIcon>
                  {"\n"}
                </button>
                {"\n"}
              </div>
              {"\n"}
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                {"Send your quantity and sizing specifics directly to Ravi Kumar via Craftora bilingual voice assistant."}
              </p>
              {"\n"}
              <div className="space-y-space-xs">
                {"\n"}
                <div>
                  {"\n"}
                  <label className="block font-label-sm text-label-sm text-on-surface mb-1">
                    {"Expected Quantity"}
                  </label>
                  {"\n"}
                  <div className="flex gap-space-xs">
                    {"\n"}
                    <button className="flex-1 py-2 rounded-lg bg-surface-container text-on-surface font-label-md text-label-md hover:bg-secondary-container hover:text-on-secondary-container active:scale-95 transition-colors" type="button">
                      {"10–25"}
                    </button>
                    {"\n"}
                    <button className="flex-1 py-2 rounded-lg bg-secondary-container text-on-secondary-container font-label-md text-label-md" type="button">
                      {"25–50"}
                    </button>
                    {"\n"}
                    <button className="flex-1 py-2 rounded-lg bg-surface-container text-on-surface font-label-md text-label-md hover:bg-secondary-container hover:text-on-secondary-container active:scale-95 transition-colors" type="button">
                      {"100+"}
                    </button>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
                <div>
                  {"\n"}
                  <label className="block font-label-sm text-label-sm text-on-surface mb-1">
                    {"Your Voice Note or Requirement"}
                  </label>
                  {"\n"}
                  <div className="relative">
                    {"\n"}
                    <input className="w-full h-[52px] px-3 pr-12 rounded-xl bg-surface-container text-on-surface placeholder:text-on-surface-variant/60 font-body-sm text-body-sm focus:outline-none focus:ring-2 focus:ring-primary" placeholder="Speak or describe custom sizes, styles..." type="text" />
                    {"\n"}
                    <button className="absolute right-2 top-2 w-9 h-9 rounded-lg bg-primary text-on-primary flex items-center justify-center shadow-sm" type="button">
                      {"\n"}
                      <MaterialIcon className="material-symbols-outlined text-[18px]">
                        {"mic"}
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
              <div className="pt-space-sm flex gap-space-xs">
                {"\n"}
                <button className="flex-1 h-[48px] rounded-xl bg-surface-container text-on-surface font-label-md text-label-md" type="button">
                  {"\n          Cancel\n        "}
                </button>
                {"\n"}
                <button className="flex-1 h-[48px] rounded-xl bg-primary text-on-primary font-label-md text-label-md shadow-sm" type="button">
                  {"\n          Send to Artisan\n        "}
                </button>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="fixed top-20 inset-x-margin-mobile z-50 pointer-events-none flex flex-col items-center gap-2" id="toastContainer" />
          {"\n"}
        </div>
        {"\n"}
      </main>
      {"\n\n"}
    </StitchScreen>
  );
}


