import { StitchScreen } from "../../layouts/StitchScreen";
import { MaterialIcon } from "../../components/MaterialIcon";
import { ImageWithFallback } from "../../components/ImageWithFallback";
import { BottomNavigation } from "../../components/BottomNavigation";
import craftbridgeLogo from "../../assets/craftbridge-logo.jpeg";

export default function MarketplaceListingPage() {
  return (
    <StitchScreen id="marketplace-listing" bodyClassName="bg-surface text-on-surface font-body-md text-body-md flex flex-col min-h-[884px]">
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
          <div className="px-margin-mobile pt-space-sm pb-space-lg flex flex-col gap-space-md">
            {"\n"}
            {"\n"}
            <div className="flex items-center justify-between">
              {"\n"}
              <button className="flex items-center gap-space-xs text-primary font-label-md text-label-md active:opacity-75 transition-opacity" type="button">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[20px]">
                  {"arrow_back"}
                </MaterialIcon>
                {"\n"}
                <span className="">
                  {"Back to Sell Everywhere"}
                </span>
                {"\n"}
              </button>
              {"\n"}
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary-container/15 text-tertiary font-label-sm text-label-sm">
                {"\n"}
                <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse" />
                {"\n        Samarth Initiative Active\n      "}
              </span>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="p-card-padding rounded-xl bg-surface-container-high shadow-sm relative overflow-hidden">
              {"\n"}
              <div className="flex items-start gap-space-sm relative z-10">
                {"\n"}
                <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[20px]">
                    {"auto_awesome"}
                  </MaterialIcon>
                  {"\n"}
                </div>
                {"\n"}
                <div className="flex flex-col">
                  {"\n"}
                  <h2 className="font-headline-sm text-headline-sm text-on-surface">
                    {"One Product → Multiple Commerce Formats"}
                  </h2>
                  {"\n"}
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                    {"Craftora AI adapted your voice description into Flipkart's structured vertical specifications and taxonomy."}
                  </p>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-primary/5 pointer-events-none" />
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="rounded-xl bg-surface-container-lowest shadow-md overflow-hidden flex flex-col">
              {"\n"}
              {"\n"}
              <div className="px-card-padding py-2.5 bg-surface-container flex items-center justify-between">
                {"\n"}
                <div className="flex items-center gap-space-xs">
                  {"\n"}
                  <span className="inline-block px-2 py-0.5 rounded bg-[#2874f0] text-white font-label-sm text-[10px] uppercase font-extrabold tracking-wide">
                    {"Flipkart"}
                  </span>
                  {"\n"}
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    {"Listing Mockup"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <span className="text-on-surface-variant text-[11px] font-label-sm flex items-center gap-1">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[14px] text-tertiary">
                    {"verified"}
                  </MaterialIcon>
                  {"\n          Catalog Ready\n        "}
                </span>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="relative w-full aspect-square bg-surface-container-low overflow-hidden">
                {"\n"}
                <ImageWithFallback className="w-full h-full object-cover" data-alt="Close-up studio view of a handcrafted terracotta water pot sitting on a rustic wooden artisan workbench, warm ambient kiln-fired natural tones, delicate floral carving pattern, traditional Indian earthenware vessel with earth-colored depth" src="https://lh3.googleusercontent.com/aida/ALJJyrAkLQOA2akrAzvzPbJ_J0w2wySd0H6MIpWDNyl_DGGZXuZrRxMM3GawX7jjYuvEJvKZFWSVwgGvOWPVfVcC8ic033agg5BvF1xz42Ug93Ek2Pjp3bnX067pflGtqfWn5ywknrcuFXh2HYf73Cm24aIMolt_POtxGbO8BqJzHHnlZLL4NJ32vemCrJxOvDfJqmF7RwkkpkFNZI_wrBedDcHLa2BVz8UvoIgw4FAYRw_mPII0G5c" />
                {"\n"}
                <div className="absolute top-3 left-3 bg-tertiary text-on-tertiary px-3 py-1 rounded-full shadow-sm flex items-center gap-1.5">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[15px]" style={{"fontVariationSettings": "'FILL' 1"}}>
                    {"eco"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="font-label-sm text-label-sm tracking-wide">
                    {"Flipkart Samarth Verified"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <div className="absolute bottom-3 right-3 bg-inverse-surface/85 backdrop-blur-md text-inverse-on-surface px-2.5 py-1 rounded-lg text-label-sm font-label-sm flex items-center gap-1">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[15px]">
                    {"photo_camera"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="">
                    {"1 of 4 Photos"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="p-card-padding flex flex-col gap-space-md">
                {"\n"}
                {"\n"}
                <div>
                  {"\n"}
                  <div className="text-[11px] font-label-sm uppercase tracking-wider text-on-surface-variant mb-1">
                    {"\n            Home & Kitchen > Cookware > Earthenware\n          "}
                  </div>
                  {"\n"}
                  <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold leading-snug">
                    {"\n            Traditional Handmade Terracotta Water Pot (Earthen Clay, Brown, 1 Piece)\n          "}
                  </h3>
                  {"\n"}
                </div>
                {"\n"}
                {"\n"}
                <div className="p-3 rounded-lg bg-surface-container-low flex items-baseline gap-2.5">
                  {"\n"}
                  <span className="font-headline-md text-headline-md text-primary">
                    {"₹899"}
                  </span>
                  {"\n"}
                  <span className="font-body-sm text-body-sm text-on-surface-variant line-through">
                    {"₹1,499"}
                  </span>
                  {"\n"}
                  <span className="font-label-sm text-label-sm text-tertiary font-bold">
                    {"40% off"}
                  </span>
                  {"\n"}
                  <span className="ml-auto font-label-sm text-label-sm text-on-surface-variant bg-surface-container px-2 py-0.5 rounded">
                    {"Free Delivery"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                {"\n"}
                <div className="p-3.5 rounded-lg bg-tertiary-container/15 flex items-start gap-space-sm">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-tertiary text-[22px] shrink-0 mt-0.5">
                    {"handshake"}
                  </MaterialIcon>
                  {"\n"}
                  <div className="flex flex-col">
                    {"\n"}
                    <span className="font-label-md text-label-md text-tertiary font-bold">
                      {"Flipkart Samarth Advantage"}
                    </span>
                    {"\n"}
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                      {"\n              Promoted under Flipkart Samarth for rural artisans — subsidized fulfillment & dedicated craft badge.\n            "}
                    </p>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
                {"\n"}
                <div className="flex flex-col">
                  {"\n"}
                  <h4 className="font-label-lg text-label-lg text-on-surface mb-2 flex items-center gap-1.5">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-primary text-[18px]">
                      {"table_rows"}
                    </MaterialIcon>
                    {"\n            Structured Specifications\n          "}
                  </h4>
                  {"\n"}
                  <div className="rounded-lg bg-surface-container-low divide-y divide-surface-container overflow-hidden">
                    {"\n"}
                    <div className="grid grid-cols-2 p-3 text-body-sm font-body-sm">
                      {"\n"}
                      <span className="text-on-surface-variant">
                        {"Material"}
                      </span>
                      {"\n"}
                      <span className="text-on-surface font-semibold">
                        {"Natural Terracotta Clay"}
                      </span>
                      {"\n"}
                    </div>
                    {"\n"}
                    <div className="grid grid-cols-2 p-3 text-body-sm font-body-sm">
                      {"\n"}
                      <span className="text-on-surface-variant">
                        {"Craft Technique"}
                      </span>
                      {"\n"}
                      <span className="text-on-surface font-semibold">
                        {"Hand-thrown Pottery"}
                      </span>
                      {"\n"}
                    </div>
                    {"\n"}
                    <div className="grid grid-cols-2 p-3 text-body-sm font-body-sm">
                      {"\n"}
                      <span className="text-on-surface-variant">
                        {"Color"}
                      </span>
                      {"\n"}
                      <span className="text-on-surface font-semibold">
                        {"Natural Earthen Terracotta"}
                      </span>
                      {"\n"}
                    </div>
                    {"\n"}
                    <div className="grid grid-cols-2 p-3 text-body-sm font-body-sm">
                      {"\n"}
                      <span className="text-on-surface-variant">
                        {"Handcrafted"}
                      </span>
                      {"\n"}
                      <span className="text-tertiary font-semibold flex items-center gap-1">
                        {"\n"}
                        <MaterialIcon className="material-symbols-outlined text-[16px]">
                          {"check_circle"}
                        </MaterialIcon>
                        {" Yes (Artisan Verified)\n              "}
                      </span>
                      {"\n"}
                    </div>
                    {"\n"}
                    <div className="grid grid-cols-2 p-3 text-body-sm font-body-sm">
                      {"\n"}
                      <span className="text-on-surface-variant">
                        {"Package Contents"}
                      </span>
                      {"\n"}
                      <span className="text-on-surface font-semibold">
                        {"1 Water Pot with Lid"}
                      </span>
                      {"\n"}
                    </div>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
                {"\n"}
                <div className="flex flex-col">
                  {"\n"}
                  <h4 className="font-label-lg text-label-lg text-on-surface mb-1.5">
                    {"Product Description"}
                  </h4>
                  {"\n"}
                  <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed bg-surface-container-low p-3.5 rounded-lg">
                    {"\n            Handcrafted using traditional pottery techniques by skilled local artisans. Made from natural terracotta and shaped using time-honored methods. Promotes healthy alkaline hydration through natural micro-porous cooling.\n          "}
                  </p>
                  {"\n"}
                </div>
                {"\n"}
                {"\n"}
                <div className="flex items-center justify-between p-3 rounded-lg bg-secondary-container/30">
                  {"\n"}
                  <div className="flex items-center gap-2">
                    {"\n"}
                    <button aria-label="Listen to voice recording" className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center active:scale-95 transition-transform" type="button">
                      {"\n"}
                      <MaterialIcon className="material-symbols-outlined text-[18px]">
                        {"play_arrow"}
                      </MaterialIcon>
                      {"\n"}
                    </button>
                    {"\n"}
                    <div className="flex flex-col">
                      {"\n"}
                      <span className="font-label-sm text-label-sm text-on-surface font-bold">
                        {"Source Voice Recording"}
                      </span>
                      {"\n"}
                      <span className="font-body-sm text-[11px] text-on-surface-variant">
                        {"Hindi dialect • 0:42 recorded"}
                      </span>
                      {"\n"}
                    </div>
                    {"\n"}
                  </div>
                  {"\n"}
                  <span className="font-label-sm text-label-sm text-primary font-bold">
                    {"Transcribed"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="flex flex-col gap-space-sm pt-space-xs">
              {"\n"}
              <button className="w-full h-[52px] px-space-md rounded-xl bg-primary text-on-primary font-label-lg text-label-lg shadow-md hover:bg-primary-container active:scale-[0.98] transition-all flex items-center justify-center gap-2" type="button">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[20px]">
                  {"cloud_upload"}
                </MaterialIcon>
                {"\n"}
                <span className="">
                  {"Publish Listing to Flipkart"}
                </span>
                {"\n"}
              </button>
              {"\n"}
              <button className="w-full h-[52px] px-space-md rounded-xl bg-surface-container-high text-on-surface font-label-lg text-label-lg hover:bg-surface-variant active:scale-[0.98] transition-all flex items-center justify-center gap-2" type="button">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[20px]">
                  {"arrow_back"}
                </MaterialIcon>
                {"\n"}
                <span className="">
                  {"Back to Sell Everywhere"}
                </span>
                {"\n"}
              </button>
              {"\n"}
              <div className="flex justify-center pt-space-xs">
                {"\n"}
                <a className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1" href="#">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[16px]">
                    {"menu_book"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="">
                    {"Return to Smart Catalog"}
                  </span>
                  {"\n"}
                </a>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
        </div>
        {"\n"}
      </main>
      <BottomNavigation variant="commerce" active="products" />
      {"\n\n"}
    </StitchScreen>
  );
}


