import { Link } from "react-router";
import { StitchScreen } from "../../layouts/StitchScreen";
import { MaterialIcon } from "../../components/MaterialIcon";
import { ImageWithFallback } from "../../components/ImageWithFallback";
import { ArtisanBusinessPhotoPanel } from "../../components/ArtisanBusinessPhotoPanel";
import { BottomNavigation } from "../../components/BottomNavigation";
import terracottaWaterPot from "../../assets/terracotta-water-pot.jpeg";

export default function StudioDashboardPage() {
  return (
    <StitchScreen id="studio-dashboard" bodyClassName="bg-surface text-on-surface font-body-md text-body-md flex flex-col min-h-[884px] antialiased selection:bg-secondary-container">
      <header className="fixed top-0 w-full z-50 pt-safe bg-surface/85 backdrop-blur-xl shadow-[0_2px_8px_rgba(44,24,16,0.04)]">
        <div className="h-16 px-margin-mobile flex items-center justify-between">
          <div className="flex items-center gap-space-sm">
            <ImageWithFallback alt="Craftora" className="h-8 w-auto object-contain" src="https://lh3.googleusercontent.com/aida/AEtjO1UbyH2Lotvrv5iAlG0nRhgSTXmR8ROaYMKy-NgFQDrnQKyhtvujEqX8QMeEqxK2g2hI6_aJKK6Q0ryN9EJ9X1wq2F6I8Xvo4oeBJd0YNSv3gAsBhsUMWfomPunCqtz-K1pCON537FY4ARNUpvGnt6ArYsnEIdlogodOw7-QY34Uqko-LnI8Cl-8XVAP-zbTgQFs1L8v3lnMgpeDcvS61Ef8o8DfAQ7ZtS50RbVqiMPuWbdIXDnQlvIRKg" />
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
              <ImageWithFallback alt="Craftora" className="h-8 w-auto object-contain" src="https://lh3.googleusercontent.com/aida/AEtjO1UbyH2Lotvrv5iAlG0nRhgSTXmR8ROaYMKy-NgFQDrnQKyhtvujEqX8QMeEqxK2g2hI6_aJKK6Q0ryN9EJ9X1wq2F6I8Xvo4oeBJd0YNSv3gAsBhsUMWfomPunCqtz-K1pCON537FY4ARNUpvGnt6ArYsnEIdlogodOw7-QY34Uqko-LnI8Cl-8XVAP-zbTgQFs1L8v3lnMgpeDcvS61Ef8o8DfAQ7ZtS50RbVqiMPuWbdIXDnQlvIRKg" />
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1 flex flex-col relative w-full pt-16 pb-28 px-margin-mobile bg-surface">
        <div className="flex flex-col w-full gap-space-md">
          {"\n"}
          {"\n"}
          <div className="flex items-center justify-between bg-surface-container p-card-padding rounded-xl shadow-sm">
            {"\n"}
            <div className="flex flex-col min-w-0 pr-space-xs">
              {"\n"}
              <div className="flex items-center gap-space-xs">
                {"\n"}
                <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface truncate">
                  {"Good Morning, Lakshmi"}
                </h2>
                {"\n"}
                <span className="text-[20px] animate-bounce select-none">
                  {"👋"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <div className="flex items-center gap-1.5 mt-1 text-on-surface-variant">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[16px] text-primary">
                  {"storefront"}
                </MaterialIcon>
                {"\n"}
                <p className="font-body-sm text-body-sm truncate">
                  {"Mud & Fire Pottery Studio, Karnataka"}
                </p>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
            <div className="flex items-center gap-1.5 bg-tertiary/10 text-tertiary px-space-sm py-1 rounded-full shrink-0">
              {"\n"}
              <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse" />
              {"\n"}
              <span className="font-label-sm text-label-sm font-bold">
                {"Studio Active"}
              </span>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="relative overflow-hidden bg-gradient-to-br from-surface-container-high via-surface-container to-secondary-container/40 p-card-padding rounded-xl shadow-md flex flex-col gap-space-md">
            {"\n"}
            <div className="flex items-start gap-space-sm">
              {"\n"}
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[24px]">
                  {"auto_awesome"}
                </MaterialIcon>
                {"\n"}
              </div>
              {"\n"}
              <div className="flex-1 min-w-0">
                {"\n"}
                <div className="flex items-center justify-between mb-1">
                  {"\n"}
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold">
                    {"AI Sahayak Update"}
                  </span>
                  {"\n"}
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    {"Just now"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <p className="font-headline-sm text-headline-sm text-on-surface leading-snug">
                  {"\n          Your "}
                  <strong className="text-primary font-semibold">
                    {"Terracotta Water Pot & Lamp"}
                  </strong>
                  {" received 32 views this week.\n        "}
                </p>
                {"\n"}
                <div className="inline-flex items-center gap-1.5 mt-2 bg-surface-container-lowest/80 backdrop-blur-sm px-2.5 py-1 rounded-full shadow-sm text-on-surface">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[16px] text-tertiary">
                    {"local_shipping"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="font-label-md text-label-md font-semibold text-tertiary">
                    {"1 bulk order inquiry from Bengaluru"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="flex items-center justify-between pt-space-xs">
              {"\n"}
              <div className="flex items-center gap-space-xs text-on-surface-variant">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[18px]">
                  {"graphic_eq"}
                </MaterialIcon>
                {"\n"}
                <span className="font-label-md text-label-md">
                  {"Tap mic to reply or ask"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <button aria-label="Ask using Voice" className="relative group flex items-center gap-space-xs bg-primary text-on-primary pl-4 pr-5 h-12 rounded-full shadow-[0_4px_14px_rgba(159,60,22,0.3)] active:scale-95 transition-all" id="mainVoiceFab" type="button">
                {"\n"}
                <span className="absolute -inset-1 rounded-full bg-primary/30 animate-ping pointer-events-none opacity-60" />
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[22px]">
                  {"mic"}
                </MaterialIcon>
                {"\n"}
                <span className="font-label-lg text-label-lg tracking-wide">
                  {"Ask Voice AI"}
                </span>
                {"\n"}
              </button>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="flex flex-col gap-space-xs">
            {"\n"}
            <div className="flex items-center justify-between px-1">
              {"\n"}
              <h3 className="font-headline-sm text-headline-sm text-on-surface">
                {"Quick Studio Actions"}
              </h3>
              {"\n"}
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                {"Craft Tools"}
              </span>
              {"\n"}
            </div>
            {"\n"}
            <div className="desktop-tile-grid grid grid-cols-2 gap-space-sm">
              {"\n"}
              {"\n"}
              <Link to="/artisan/products/new" className="flex flex-col text-left p-space-md rounded-xl bg-surface-container hover:bg-surface-container-high transition-colors shadow-sm group">
                {"\n"}
                <div className="w-11 h-11 rounded-lg bg-primary-fixed flex items-center justify-center text-on-primary-fixed mb-space-sm group-hover:scale-105 transition-transform">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[24px]">
                    {"add_a_photo"}
                  </MaterialIcon>
                  {"\n"}
                </div>
                {"\n"}
                <span className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                  {"Add Product"}
                </span>
                {"\n"}
                <span className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                  {"Photo + Voice"}
                </span>
                {"\n"}
              </Link>
              {"\n"}
              {"\n"}
              <button className="flex flex-col text-left p-space-md rounded-xl bg-surface-container hover:bg-surface-container-high transition-colors shadow-sm group" type="button">
                {"\n"}
                <div className="w-11 h-11 rounded-lg bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed mb-space-sm group-hover:scale-105 transition-transform">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[24px]">
                    {"inventory_2"}
                  </MaterialIcon>
                  {"\n"}
                </div>
                {"\n"}
                <span className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                  {"My Products"}
                </span>
                {"\n"}
                <div className="flex items-center gap-1.5 mt-0.5">
                  {"\n"}
                  <span className="w-2 h-2 rounded-full bg-tertiary" />
                  {"\n"}
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    {"4 Active items"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
              </button>
              {"\n"}
              {"\n"}
              <button className="flex flex-col text-left p-space-md rounded-xl bg-surface-container hover:bg-surface-container-high transition-colors shadow-sm group" type="button">
                {"\n"}
                <div className="w-11 h-11 rounded-lg bg-tertiary-fixed flex items-center justify-center text-on-tertiary-fixed mb-space-sm group-hover:scale-105 transition-transform">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[24px]">
                    {"mic_double"}
                  </MaterialIcon>
                  {"\n"}
                </div>
                {"\n"}
                <span className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                  {"Update Stock"}
                </span>
                {"\n"}
                <span className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                  {"Voice quick update"}
                </span>
                {"\n"}
              </button>
              {"\n"}
              {"\n"}
              <button className="flex flex-col text-left p-space-md rounded-xl bg-surface-container hover:bg-surface-container-high transition-colors shadow-sm group" type="button">
                {"\n"}
                <div className="w-11 h-11 rounded-lg bg-primary-container/20 flex items-center justify-center text-primary mb-space-sm group-hover:scale-105 transition-transform">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[24px]">
                    {"psychology"}
                  </MaterialIcon>
                  {"\n"}
                </div>
                {"\n"}
                <span className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                  {"AI Copilot"}
                </span>
                {"\n"}
                <span className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                  {"Business insights"}
                </span>
                {"\n"}
              </button>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="bg-surface-container p-card-padding rounded-xl shadow-sm flex flex-col gap-space-md">
            {"\n"}
            <div className="flex items-center justify-between">
              {"\n"}
              <div className="flex items-center gap-space-xs">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[20px] text-primary">
                  {"finance_mode"}
                </MaterialIcon>
                {"\n"}
                <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                  {"Studio Performance"}
                </h3>
                {"\n"}
              </div>
              {"\n"}
              <span className="bg-secondary-container text-on-secondary-container px-2.5 py-0.5 rounded-full font-label-sm text-label-sm">
                {"This Month"}
              </span>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="grid grid-cols-3 gap-space-xs">
              {"\n"}
              {"\n"}
              <div className="bg-surface-container-lowest p-space-sm rounded-lg flex flex-col justify-between">
                {"\n"}
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  {"Revenue"}
                </span>
                {"\n"}
                <div className="mt-1">
                  {"\n"}
                  <p className="font-headline-sm text-headline-sm font-bold text-on-surface">
                    {"₹24,500"}
                  </p>
                  {"\n"}
                  <div className="flex items-center text-tertiary mt-0.5 font-label-sm text-label-sm font-bold">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[14px]">
                      {"arrow_upward"}
                    </MaterialIcon>
                    {"\n"}
                    <span className="">
                      {"+18%"}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="bg-surface-container-lowest p-space-sm rounded-lg flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    {"Orders"}
                  </span>
                  <span className="bg-tertiary/10 text-tertiary px-1 py-0.5 rounded text-[11px] font-bold">
                    {"+1 Gig"}
                  </span>
                </div>
                <div className="mt-1">
                  <p className="font-headline-sm text-headline-sm font-bold text-on-surface">
                    {"35"}
                  </p>
                  <div className="flex items-center gap-1 text-[11px] font-bold text-tertiary">
                    <MaterialIcon className="material-symbols-outlined text-[13px]">
                      {"verified"}
                    </MaterialIcon>
                    <span className="">
                      {"1 Gig Active"}
                    </span>
                  </div>
                </div>
              </div>
              {"\n"}
              {"\n"}
              <div className="bg-surface-container-lowest p-space-sm rounded-lg flex flex-col justify-between">
                {"\n"}
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  {"Rating"}
                </span>
                {"\n"}
                <div className="mt-1">
                  {"\n"}
                  <div className="flex items-center gap-1">
                    {"\n"}
                    <p className="font-headline-sm text-headline-sm font-bold text-on-surface">
                      {"4.8"}
                    </p>
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[16px] text-primary" style={{"fontVariationSettings": "'FILL' 1"}}>
                      {"star"}
                    </MaterialIcon>
                    {"\n"}
                  </div>
                  {"\n"}
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    {"112 reviews"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="bg-surface-container-lowest/60 p-space-sm rounded-lg flex items-center justify-between">
              {"\n"}
              <div className="flex flex-col">
                {"\n"}
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  {"Weekly Dispatch Trend"}
                </span>
                {"\n"}
                <span className="font-body-sm text-body-sm font-semibold text-on-surface">
                  {"Consistent growth across south zone"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <svg className="w-24 h-8 text-primary overflow-visible" fill="none" viewBox="0 0 100 30" xmlns="http://www.w3.org/2000/svg">
                {"\n"}
                <path d="M0 24 Q 20 20, 35 15 T 70 8 T 100 2" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" />
                {"\n"}
                <path d="M0 24 Q 20 20, 35 15 T 70 8 T 100 2 L 100 30 L 0 30 Z" fill="currentColor" fillOpacity="0.1" />
                {"\n"}
                <circle className="fill-primary" cx="100" cy="2" r="3.5" />
                {"\n"}
              </svg>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="bg-secondary-fixed/50 p-card-padding rounded-xl shadow-sm flex items-start gap-space-sm">
            {"\n"}
            <div className="w-9 h-9 rounded-full bg-secondary-container flex items-center justify-center text-primary shrink-0 mt-0.5">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[20px]">
                {"lightbulb"}
              </MaterialIcon>
              {"\n"}
            </div>
            {"\n"}
            <div className="flex-1 min-w-0">
              {"\n"}
              <div className="flex items-center gap-1.5 mb-1">
                {"\n"}
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold">
                  {"AI Insight"}
                </span>
                {"\n"}
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                {"\n"}
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  {"Market Demand"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <p className="font-body-md text-body-md text-on-surface">
                {"\n        Your "}
                <strong>
                  {"Terracotta Lamp"}
                </strong>
                {" is your best-performing product. Demand increased by "}
                <span className="text-tertiary font-bold">
                  {"18%"}
                </span>
                {" in Bengaluru craft markets.\n      "}
              </p>
              {"\n"}
              <button className="mt-2.5 inline-flex items-center gap-1 font-label-md text-label-md text-primary font-bold hover:underline" type="button">
                {"\n"}
                <span className="">
                  {"View pricing recommendation"}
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
          <div id="activeFlexGigCard" className="bg-gradient-to-br from-secondary-container/50 via-surface-container to-surface-container-high p-card-padding rounded-xl shadow-sm border border-outline-variant/30 flex flex-col gap-space-sm">
            <div className="flex items-center justify-between flex-wrap gap-1">
              <div className="inline-flex items-center gap-1.5 bg-tertiary/15 text-tertiary px-2.5 py-1 rounded-full">
                <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse" />
                <span className="font-label-sm text-label-sm font-bold uppercase tracking-wider">
                  {"Active Flex Gig • Ramanagara Co-op"}
                </span>
              </div>
              <span className="font-label-sm text-label-sm text-primary font-bold bg-primary-fixed px-2 py-0.5 rounded-full">
                {"Escrow Secured"}
              </span>
            </div>
            <div className="flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <h4 className="font-headline-sm text-headline-sm font-bold text-on-surface leading-snug">
                  {"40 Diwali Clay Diya Edge-Carving"}
                </h4>
                <span className="text-primary font-extrabold text-[16px] shrink-0">
                  {"₹2,800"}
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                {"Custom terracotta filigree edging for festive bulk order"}
              </p>
            </div>
            <div className="bg-surface-container-lowest/90 rounded-lg p-space-sm flex flex-col gap-1.5 shadow-sm">
              <div className="flex items-center gap-2 text-on-surface">
                <MaterialIcon className="material-symbols-outlined text-[18px] text-primary shrink-0">
                  {"event"}
                </MaterialIcon>
                <span className="font-label-md text-label-md font-semibold">
                  {"Tomorrow, Oct 24 • 1:00 PM – 5:00 PM"}
                </span>
                <span className="text-on-surface-variant font-label-sm text-label-sm">
                  {"(Batch 1 of 2)"}
                </span>
              </div>
              <div className="flex items-center gap-2 text-on-surface-variant">
                <MaterialIcon className="material-symbols-outlined text-[18px] text-tertiary shrink-0">
                  {"location_on"}
                </MaterialIcon>
                <span className="font-body-sm text-body-sm">
                  {"Co-op Kiln Studio (3.2 km away) • Wheel Bay #4"}
                </span>
              </div>
              <div className="flex items-center gap-1.5 pt-1 text-tertiary border-t border-outline-variant/20 font-label-sm text-label-sm font-semibold">
                <MaterialIcon className="material-symbols-outlined text-[16px]">
                  {"lock"}
                </MaterialIcon>
                <span className="">
                  {"₹2,800 Guaranteed Payout queued for instant UPI settlement upon batch check-out"}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-space-xs pt-1">
              <button className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-space-sm rounded-lg bg-primary text-on-primary font-label-md text-label-md font-bold shadow-sm active:scale-95 transition-all" type="button">
                <MaterialIcon className="material-symbols-outlined text-[18px]">
                  {"assignment"}
                </MaterialIcon>
                <span className="">
                  {"View Gig Details"}
                </span>
              </button>
              <button className="inline-flex items-center justify-center gap-1 py-2 px-space-sm rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-md text-label-md font-semibold transition-colors active:scale-95" type="button">
                <MaterialIcon className="material-symbols-outlined text-[18px] text-primary">
                  {"near_me"}
                </MaterialIcon>
                <span className="">
                  {"Navigate"}
                </span>
              </button>
              <button aria-label="Call Guild Master" className="inline-flex items-center justify-center p-2 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface-variant transition-colors active:scale-95" type="button">
                <MaterialIcon className="material-symbols-outlined text-[18px]">
                  {"call"}
                </MaterialIcon>
              </button>
            </div>
          </div>
          <div className="flex flex-col gap-space-sm">
            {"\n"}
            <div className="flex items-center justify-between px-1">
              {"\n"}
              <h3 className="font-headline-sm text-headline-sm text-on-surface">
                {"Featured Studio Piece"}
              </h3>
              {"\n"}
              <a className="font-label-md text-label-md text-primary font-semibold" href="#">
                {"View All (4)"}
              </a>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="bg-surface-container p-card-padding rounded-xl shadow-sm flex gap-space-md items-center">
              {"\n"}
              <div className="w-24 h-24 rounded-lg overflow-hidden bg-surface-container-high shrink-0 shadow-sm">
                {"\n"}
                <ImageWithFallback alt="Handmade Terracotta Water Pot" className="w-full h-full object-cover" data-alt="Exquisite handmade terracotta water pot with intricate floral engravings sitting on a rustic wooden artisan workbench, bathed in warm golden daylight inside a Karnataka rural pottery workshop." src={terracottaWaterPot} />
                {"\n"}
              </div>
              {"\n"}
              <div className="flex-1 min-w-0 flex flex-col justify-between">
                {"\n"}
                <div>
                  {"\n"}
                  <div className="flex items-center justify-between gap-1">
                    {"\n"}
                    <span className="bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm px-2 py-0.5 rounded-full font-bold">
                      {"Ready to Ship"}
                    </span>
                    {"\n"}
                    <span className="font-headline-sm text-headline-sm text-primary font-extrabold">
                      {"₹899"}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                  <h4 className="font-headline-sm text-headline-sm text-on-surface mt-1 truncate">
                    {"Terracotta Water Pot"}
                  </h4>
                  {"\n"}
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    {"Hand-etched floral motif"}
                  </p>
                  {"\n"}
                </div>
                {"\n"}
                <div className="flex items-center justify-between mt-space-sm pt-space-xs bg-surface-container-lowest px-space-sm py-1 rounded-md">
                  {"\n"}
                  <div className="flex items-center gap-1.5">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[16px] text-tertiary">
                      {"inventory"}
                    </MaterialIcon>
                    {"\n"}
                    <span className="font-label-md text-label-md font-semibold text-on-surface">
                      {"Stock: 12 units"}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                  <button aria-label="Voice update stock for Terracotta Pot" className="text-primary hover:text-primary-container p-1 rounded-full active:scale-90 transition-transform" type="button">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[20px]">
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
          </div>
          {"\n"}
        </div>
        {"\n"}
        <ArtisanBusinessPhotoPanel />
      </main>
      <BottomNavigation variant="artisan" active="home" />
      {"\n\n"}
    </StitchScreen>
  );
}


