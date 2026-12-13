import { StitchScreen } from "../../layouts/StitchScreen";
import { MaterialIcon } from "../../components/MaterialIcon";
import { ImageWithFallback } from "../../components/ImageWithFallback";
import { BottomNavigation } from "../../components/BottomNavigation";
import { AccountMenu } from "../../components/AccountMenu";

export default function WorkAvailabilityPage() {
  return (
    <StitchScreen id="work-availability" bodyClassName="bg-surface text-on-surface font-body-md text-body-md flex flex-col min-h-[884px] antialiased selection:bg-secondary-container">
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
              <AccountMenu roleHint="artisan" />
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1 flex flex-col relative w-full pt-16 pb-28 px-margin-mobile bg-surface">
        <div className="flex flex-col w-full">
          {"\n"}
          <div className="flex flex-col gap-space-lg pb-space-2xl">
            {"\n"}
            {"\n"}
            <div className="flex flex-col gap-space-xs pt-space-xs">
              {"\n"}
              <div className="flex items-center gap-space-xs">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-primary text-[18px]">
                  {"handshake"}
                </MaterialIcon>
                {"\n"}
                <span className="font-label-sm text-label-sm text-primary uppercase tracking-wider">
                  {"Artisan Hub • Flexible Earnings"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface font-extrabold tracking-tight">
                {"Flex Work & Community Gigs"}
              </h2>
              {"\n"}
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                {"\n        Monetize your craft hours between workshop firings. Set your skills, rates, and get matched with cooperative batches and local guild projects.\n      "}
              </p>
              {"\n"}
              {"\n"}
              <div className="mt-space-xs flex items-center justify-between p-space-sm rounded-xl bg-surface-container-low shadow-sm">
                {"\n"}
                <div className="flex items-center gap-space-sm">
                  {"\n"}
                  <span className="relative flex h-3 w-3">
                    {"\n"}
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-tertiary opacity-75" />
                    {"\n"}
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-tertiary" />
                    {"\n"}
                  </span>
                  {"\n"}
                  <span className="font-label-md text-label-md text-on-surface font-semibold">
                    {"14 Active Gig Matches in your cluster"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <span className="font-label-sm text-label-sm bg-tertiary-fixed text-on-tertiary-fixed px-2.5 py-1 rounded-full font-bold">
                  {"Fast Fill"}
                </span>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="p-space-md rounded-2xl bg-secondary-container text-on-secondary-container shadow-sm flex items-center justify-between gap-space-sm">
              {"\n"}
              <div className="flex items-center gap-space-sm">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-primary text-[28px]">
                  {"record_voice_over"}
                </MaterialIcon>
                {"\n"}
                <div className="flex flex-col">
                  {"\n"}
                  <span className="font-label-md text-label-md font-bold text-on-secondary-fixed">
                    {"Voice Sahayak Available"}
                  </span>
                  {"\n"}
                  <span className="font-body-sm text-body-sm text-on-secondary-container">
                    {"Speak your preferences in Kannada or Hindi"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              <button aria-label="Listen or speak instructions" className="w-11 h-11 min-h-[44px] min-w-[44px] rounded-full bg-primary text-on-primary flex items-center justify-center shadow-md active:scale-95 transition-transform" type="button">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[20px]">
                  {"mic"}
                </MaterialIcon>
                {"\n"}
              </button>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="flex flex-col gap-space-sm">
              {"\n"}
              <div className="flex items-center justify-between">
                {"\n"}
                <div>
                  {"\n"}
                  <h3 className="font-headline-sm text-headline-sm text-on-surface">
                    {"1. Select Your Core Skills"}
                  </h3>
                  {"\n"}
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    {"Tap to activate crafts you are open to doing this week"}
                  </p>
                  {"\n"}
                </div>
                {"\n"}
                <span className="font-label-sm text-label-sm bg-primary-fixed text-on-primary-fixed px-2 py-0.5 rounded-full font-bold" id="skill-count">
                  {"3 Selected"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <div className="flex flex-wrap gap-2 pt-1" id="skills-container">
                {"\n"}
                {"\n"}
                <button className="skill-tag flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-primary text-on-primary font-label-md text-label-md shadow-sm transition-all active:scale-95" data-selected="true" type="button">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[18px]">
                    {"check"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="">
                    {"Homemade Crafts"}
                  </span>
                  {"\n"}
                </button>
                {"\n"}
                <button className="skill-tag flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-primary text-on-primary font-label-md text-label-md shadow-sm transition-all active:scale-95" data-selected="true" type="button">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[18px]">
                    {"check"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="">
                    {"Pottery & Kiln Firing"}
                  </span>
                  {"\n"}
                </button>
                {"\n"}
                <button className="skill-tag flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-primary text-on-primary font-label-md text-label-md shadow-sm transition-all active:scale-95" data-selected="true" type="button">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[18px]">
                    {"check"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="">
                    {"Handloom & Sewing"}
                  </span>
                  {"\n"}
                </button>
                {"\n"}
                {"\n"}
                <button className="skill-tag flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-surface-container text-on-surface font-label-md text-label-md shadow-sm transition-all active:scale-95" data-selected="false" type="button">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[18px] opacity-60">
                    {"add"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="">
                    {"Embroidery & Zari"}
                  </span>
                  {"\n"}
                </button>
                {"\n"}
                <button className="skill-tag flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-surface-container text-on-surface font-label-md text-label-md shadow-sm transition-all active:scale-95" data-selected="false" type="button">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[18px] opacity-60">
                    {"add"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="">
                    {"Natural Clay Sculpting"}
                  </span>
                  {"\n"}
                </button>
                {"\n"}
                <button className="skill-tag flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-surface-container text-on-surface font-label-md text-label-md shadow-sm transition-all active:scale-95" data-selected="false" type="button">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[18px] opacity-60">
                    {"add"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="">
                    {"Gardening & Herb Dyeing"}
                  </span>
                  {"\n"}
                </button>
                {"\n"}
                <button className="skill-tag flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-surface-container text-on-surface font-label-md text-label-md shadow-sm transition-all active:scale-95" data-selected="false" type="button">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[18px] opacity-60">
                    {"add"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="">
                    {"Wood Carving"}
                  </span>
                  {"\n"}
                </button>
                {"\n"}
                <button className="skill-tag flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-surface-container text-on-surface font-label-md text-label-md shadow-sm transition-all active:scale-95" data-selected="false" type="button">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[18px] opacity-60">
                    {"add"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="">
                    {"Packaging & Dispatch"}
                  </span>
                  {"\n"}
                </button>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="flex items-center gap-2 pt-1">
                {"\n"}
                <button className="flex-1 min-h-[48px] px-4 rounded-xl bg-surface-container-high text-on-surface font-label-md text-label-md flex items-center justify-center gap-2 active:scale-98 transition-transform" type="button">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[20px]">
                    {"add_circle"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="">
                    {"+ Add Custom Skill"}
                  </span>
                  {"\n"}
                </button>
                {"\n"}
                <button className="min-h-[48px] px-3.5 rounded-xl bg-surface-container-high text-primary font-label-md text-label-md flex items-center gap-1.5 active:scale-98 transition-transform" type="button">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[20px]">
                    {"mic"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="">
                    {"Speak Skills"}
                  </span>
                  {"\n"}
                </button>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="p-space-card-padding rounded-2xl bg-surface-container-lowest shadow-md flex flex-col gap-space-md">
              {"\n"}
              <div className="flex flex-col gap-1">
                {"\n"}
                <div className="flex items-center gap-2">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-tertiary text-[20px]">
                    {"verified_user"}
                  </MaterialIcon>
                  {"\n"}
                  <h3 className="font-headline-sm text-headline-sm text-on-surface">
                    {"2. Hourly Fair-Trade Rate"}
                  </h3>
                  {"\n"}
                </div>
                {"\n"}
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {"Set your transparent rate. We protect local artisans from wage undercutting."}
                </p>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="p-space-sm rounded-xl bg-tertiary-fixed/30 text-on-tertiary-fixed-variant flex items-start gap-2">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[18px] text-tertiary shrink-0 mt-0.5">
                  {"price_check"}
                </MaterialIcon>
                {"\n"}
                <span className="font-body-sm text-body-sm leading-snug">
                  <strong>
                    {"Craftora Fair Benchmark:"}
                  </strong>
                  {" ₹250/hr recommended floor for verified master guild work."}
                </span>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="flex items-center justify-between p-space-sm rounded-xl bg-surface-container-low">
                {"\n"}
                <button aria-label="Decrease rate by 20 rupees" className="w-12 h-12 min-h-[48px] min-w-[48px] rounded-xl bg-surface-container-lowest text-on-surface flex items-center justify-center shadow-sm active:scale-90 transition-transform" id="rate-decrease" type="button">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[22px]">
                    {"remove"}
                  </MaterialIcon>
                  {"\n"}
                </button>
                {"\n"}
                <div className="flex flex-col items-center">
                  {"\n"}
                  <span className="font-headline-xl-mobile text-headline-xl-mobile font-extrabold text-primary" id="hourly-display">
                    {"₹320"}
                  </span>
                  {"\n"}
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    {"per labor hour"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <button aria-label="Increase rate by 20 rupees" className="w-12 h-12 min-h-[48px] min-w-[48px] rounded-xl bg-surface-container-lowest text-on-surface flex items-center justify-center shadow-sm active:scale-90 transition-transform" id="rate-increase" type="button">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[22px]">
                    {"add"}
                  </MaterialIcon>
                  {"\n"}
                </button>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="p-space-sm rounded-xl bg-secondary-fixed/40 flex items-center justify-between">
                {"\n"}
                <div className="flex items-center gap-2">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-secondary text-[20px]">
                    {"account_balance_wallet"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="font-body-sm text-body-sm text-on-secondary-fixed-variant">
                    {"Est. Weekly Potential:"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <span className="font-label-lg text-label-lg font-bold text-on-secondary-fixed" id="weekly-estimate">
                  {"₹6,400 / wk"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <span className="font-label-sm text-label-sm text-on-surface-variant text-center -mt-2">
                {"Calculated at flexible 20 hrs commitment"}
              </span>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="p-space-card-padding rounded-2xl bg-surface-container-lowest shadow-md flex flex-col gap-space-md">
              {"\n"}
              <div>
                {"\n"}
                <h3 className="font-headline-sm text-headline-sm text-on-surface">
                  {"3. Availability & Preferred Shifts"}
                </h3>
                {"\n"}
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {"Choose when you can take on outside assignments"}
                </p>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="flex flex-col gap-1.5">
                {"\n"}
                <span className="font-label-sm text-label-sm uppercase text-on-surface-variant tracking-wide font-bold">
                  {"Days Free"}
                </span>
                {"\n"}
                <div className="grid grid-cols-7 gap-1.5">
                  {"\n"}
                  <button className="day-chip min-h-[44px] flex flex-col items-center justify-center rounded-xl bg-primary text-on-primary font-label-md text-label-md font-bold shadow-sm transition-all" data-active="true" type="button">
                    {"\n"}
                    <span className="">
                      {"M"}
                    </span>
                    {"\n"}
                  </button>
                  {"\n"}
                  <button className="day-chip min-h-[44px] flex flex-col items-center justify-center rounded-xl bg-primary text-on-primary font-label-md text-label-md font-bold shadow-sm transition-all" data-active="true" type="button">
                    {"\n"}
                    <span className="">
                      {"T"}
                    </span>
                    {"\n"}
                  </button>
                  {"\n"}
                  <button className="day-chip min-h-[44px] flex flex-col items-center justify-center rounded-xl bg-primary text-on-primary font-label-md text-label-md font-bold shadow-sm transition-all" data-active="true" type="button">
                    {"\n"}
                    <span className="">
                      {"W"}
                    </span>
                    {"\n"}
                  </button>
                  {"\n"}
                  <button className="day-chip min-h-[44px] flex flex-col items-center justify-center rounded-xl bg-primary text-on-primary font-label-md text-label-md font-bold shadow-sm transition-all" data-active="true" type="button">
                    {"\n"}
                    <span className="">
                      {"T"}
                    </span>
                    {"\n"}
                  </button>
                  {"\n"}
                  <button className="day-chip min-h-[44px] flex flex-col items-center justify-center rounded-xl bg-surface-container text-on-surface font-label-md text-label-md font-bold shadow-sm transition-all" data-active="false" type="button">
                    {"\n"}
                    <span className="">
                      {"F"}
                    </span>
                    {"\n"}
                  </button>
                  {"\n"}
                  <button className="day-chip min-h-[44px] flex flex-col items-center justify-center rounded-xl bg-surface-container text-on-surface font-label-md text-label-md font-bold shadow-sm transition-all" data-active="false" type="button">
                    {"\n"}
                    <span className="">
                      {"S"}
                    </span>
                    {"\n"}
                  </button>
                  {"\n"}
                  <button className="day-chip min-h-[44px] flex flex-col items-center justify-center rounded-xl bg-surface-container text-on-surface font-label-md text-label-md font-bold shadow-sm transition-all" data-active="false" type="button">
                    {"\n"}
                    <span className="">
                      {"S"}
                    </span>
                    {"\n"}
                  </button>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="flex flex-col gap-2">
                {"\n"}
                <span className="font-label-sm text-label-sm uppercase text-on-surface-variant tracking-wide font-bold">
                  {"Shift Preferences"}
                </span>
                {"\n"}
                <div className="flex flex-col gap-2">
                  {"\n"}
                  <label className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low cursor-pointer active:scale-98 transition-transform">
                    {"\n"}
                    <div className="flex items-center gap-2.5">
                      {"\n"}
                      <MaterialIcon className="material-symbols-outlined text-secondary text-[20px]">
                        {"wb_sunny"}
                      </MaterialIcon>
                      {"\n"}
                      <span className="font-body-md text-body-md text-on-surface">
                        {"Morning (8 AM - 12 PM)"}
                      </span>
                      {"\n"}
                    </div>
                    {"\n"}
                    <input className="w-5 h-5 accent-primary rounded cursor-pointer" type="checkbox" />
                    {"\n"}
                  </label>
                  {"\n"}
                  <label className="flex items-center justify-between p-3 rounded-xl bg-primary-fixed/30 cursor-pointer active:scale-98 transition-transform">
                    {"\n"}
                    <div className="flex items-center gap-2.5">
                      {"\n"}
                      <MaterialIcon className="material-symbols-outlined text-primary text-[20px]">
                        {"wb_twilight"}
                      </MaterialIcon>
                      {"\n"}
                      <span className="font-body-md text-body-md text-on-surface font-semibold">
                        {"Afternoon (1 PM - 5 PM)"}
                      </span>
                      {"\n"}
                    </div>
                    {"\n"}
                    <input defaultChecked={true} className="w-5 h-5 accent-primary rounded cursor-pointer" type="checkbox" />
                    {"\n"}
                  </label>
                  {"\n"}
                  <label className="flex items-center justify-between p-3 rounded-xl bg-primary-fixed/30 cursor-pointer active:scale-98 transition-transform">
                    {"\n"}
                    <div className="flex items-center gap-2.5">
                      {"\n"}
                      <MaterialIcon className="material-symbols-outlined text-primary text-[20px]">
                        {"all_inclusive"}
                      </MaterialIcon>
                      {"\n"}
                      <span className="font-body-md text-body-md text-on-surface font-semibold">
                        {"Flexible / Batch-based Output"}
                      </span>
                      {"\n"}
                    </div>
                    {"\n"}
                    <input defaultChecked={true} className="w-5 h-5 accent-primary rounded cursor-pointer" type="checkbox" />
                    {"\n"}
                  </label>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="p-3 rounded-xl bg-surface-container-low flex items-center justify-between gap-2">
                {"\n"}
                <div className="flex items-center gap-2.5">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-primary text-[22px]">
                    {"distance"}
                  </MaterialIcon>
                  {"\n"}
                  <div className="flex flex-col">
                    {"\n"}
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      {"Travel Radius"}
                    </span>
                    {"\n"}
                    <span className="font-body-md text-body-md font-semibold text-on-surface">
                      {"Within 10 km (Athani & Hub)"}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
                <button className="font-label-sm text-label-sm text-primary font-bold px-3 py-1.5 rounded-lg bg-surface-container active:scale-95 transition-transform" type="button">
                  {"\n          Change\n        "}
                </button>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="flex flex-col gap-space-sm">
              {"\n"}
              <div className="flex items-center justify-between">
                {"\n"}
                <div>
                  {"\n"}
                  <h3 className="font-headline-sm text-headline-sm text-on-surface">
                    {"4. Instant Matching Gigs Nearby"}
                  </h3>
                  {"\n"}
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    {"Immediate orders waiting for artisan availability"}
                  </p>
                  {"\n"}
                </div>
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-primary">
                  {"local_fire_department"}
                </MaterialIcon>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="p-space-card-padding rounded-2xl bg-surface-container-lowest shadow-md flex flex-col gap-space-sm cursor-pointer hover:bg-surface-container-low transition-all border border-transparent hover:border-primary/20" id="gig-card-diya" role="button" tabIndex={0} aria-label="Apply for 40 Diwali Clay Diya Edge-carving gig">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="font-label-sm text-label-sm bg-error-container text-on-error-container px-2 py-0.5 rounded-full font-bold">
                        {"Urgent Dispatch"}
                      </span>
                      <span className="font-label-sm text-label-sm bg-tertiary-fixed text-on-tertiary-fixed px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                        <MaterialIcon className="material-symbols-outlined text-[13px]">
                          {"verified"}
                        </MaterialIcon>
                        {" 96% Match"}
                      </span>
                    </div>
                    <h4 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                      {"40 Diwali Clay Diya Edge-carving"}
                    </h4>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      {"Ramanagara Potter Collective • 3.2 km away"}
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-headline-sm text-headline-sm font-extrabold text-primary">
                      {"₹350"}
                    </span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant block">
                      {"/ hour"}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-1 font-body-sm text-body-sm text-on-surface-variant border-t border-surface-container-high/60">
                  <div className="flex items-center gap-1.5">
                    <MaterialIcon className="material-symbols-outlined text-[17px] text-secondary">
                      {"schedule"}
                    </MaterialIcon>
                    <span className="">
                      {"2 days batch work"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 text-tertiary font-semibold">
                      <MaterialIcon className="material-symbols-outlined text-[17px]">
                        {"lock"}
                      </MaterialIcon>
                      <span className="">
                        {"Escrow"}
                      </span>
                    </div>
                    <button type="button" id="open-diya-modal-btn" className="font-label-sm text-label-sm bg-primary text-on-primary font-bold px-3 py-1 rounded-full shadow-sm active:scale-95 transition-transform flex items-center gap-1">
                      <MaterialIcon className="material-symbols-outlined text-[14px]">
                        {"touch_app"}
                      </MaterialIcon>
                      {"Apply"}
                    </button>
                  </div>
                </div>
              </div>
              {"\n"}
              {"\n"}
              <div className="p-space-card-padding rounded-2xl bg-surface-container-lowest shadow-md flex flex-col gap-space-sm cursor-pointer hover:bg-surface-container-low transition-all border border-transparent hover:border-primary/20" id="gig-card-diya" role="button" tabIndex={0} aria-label="Apply for 40 Diwali Clay Diya Edge-carving gig">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="font-label-sm text-label-sm bg-error-container text-on-error-container px-2 py-0.5 rounded-full font-bold">
                        {"Urgent Dispatch"}
                      </span>
                      <span className="font-label-sm text-label-sm bg-tertiary-fixed text-on-tertiary-fixed px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                        <MaterialIcon className="material-symbols-outlined text-[13px]">
                          {"verified"}
                        </MaterialIcon>
                        {" 96% Match"}
                      </span>
                    </div>
                    <h4 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                      {"40 Diwali Clay Diya Edge-carving"}
                    </h4>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      {"Ramanagara Potter Collective • 3.2 km away"}
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-headline-sm text-headline-sm font-extrabold text-primary">
                      {"₹350"}
                    </span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant block">
                      {"/ hour"}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-1 font-body-sm text-body-sm text-on-surface-variant border-t border-surface-container-high/60">
                  <div className="flex items-center gap-1.5">
                    <MaterialIcon className="material-symbols-outlined text-[17px] text-secondary">
                      {"schedule"}
                    </MaterialIcon>
                    <span className="">
                      {"2 days batch work"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 text-tertiary font-semibold">
                      <MaterialIcon className="material-symbols-outlined text-[17px]">
                        {"lock"}
                      </MaterialIcon>
                      <span className="">
                        {"Escrow"}
                      </span>
                    </div>
                    <button type="button" id="open-diya-modal-btn" className="font-label-sm text-label-sm bg-primary text-on-primary font-bold px-3 py-1 rounded-full shadow-sm active:scale-95 transition-transform flex items-center gap-1">
                      <MaterialIcon className="material-symbols-outlined text-[14px]">
                        {"touch_app"}
                      </MaterialIcon>
                      {"Apply"}
                    </button>
                  </div>
                </div>
              </div>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="p-space-md rounded-2xl bg-surface-container flex flex-col gap-space-sm">
              {"\n"}
              <div className="flex items-start gap-3">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-tertiary text-[24px] shrink-0">
                  {"health_and_safety"}
                </MaterialIcon>
                {"\n"}
                <div className="flex flex-col">
                  {"\n"}
                  <span className="font-label-md text-label-md text-on-surface font-bold">
                    {"Craftora Guaranteed Payout"}
                  </span>
                  {"\n"}
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    {"Same-day direct bank transfer via UPI upon craft inspection. 100% fair trade with zero hidden commissions."}
                  </p>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              <button className="w-full min-h-[44px] px-3 rounded-xl bg-surface-container-lowest text-on-surface font-label-md text-label-md flex items-center justify-center gap-2 shadow-sm active:scale-98 transition-transform" type="button">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-primary text-[20px]">
                  {"volume_up"}
                </MaterialIcon>
                {"\n"}
                <span className="">
                  {"Listen to Gig Rules in Kannada / Hindi"}
                </span>
                {"\n"}
              </button>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="flex flex-col gap-3 pt-space-xs">
              {"\n"}
              {"\n"}
              <div className="relative w-full flex justify-center">
                {"\n"}
                <button className="w-full min-h-[58px] rounded-2xl bg-primary text-on-primary font-headline-sm text-headline-sm flex items-center justify-center gap-2 shadow-xl active:scale-95 transition-transform" id="go-live-btn" style={{"animation": "craftbridge-blink-pulse 1.8s infinite ease-in-out"}} type="button">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[24px]">
                    {"sensors"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="">
                    {"Find Gigs Now & Go Live"}
                  </span>
                  {"\n"}
                </button>
                {"\n"}
              </div>
              {"\n"}
              <button className="w-full min-h-[50px] rounded-xl bg-transparent text-secondary font-label-lg text-label-lg flex items-center justify-center hover:bg-surface-container active:scale-98 transition-all" type="button">
                {"\n        Save & Set Availability Later\n      "}
              </button>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
        </div>
        {"\n"}
        <div id="gig-modal-overlay" className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm hidden items-end sm:items-center justify-center p-0 sm:p-4 transition-all duration-300">
          <div id="gig-modal-sheet" className="w-full max-w-lg bg-surface rounded-t-3xl sm:rounded-3xl max-h-[795px] overflow-y-auto shadow-2xl flex flex-col transform transition-transform duration-300 translate-y-full" data-stitch-vh="max-h-[795px]===max-h-[90vh]">
            <div className="sticky top-0 bg-surface/95 backdrop-blur-md px-5 pt-4 pb-3 border-b border-surface-container-high z-10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-primary-fixed/40 text-primary flex items-center justify-center font-bold">
                  <MaterialIcon className="material-symbols-outlined text-[24px]">
                    {"palette"}
                  </MaterialIcon>
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-label-sm text-label-sm text-primary uppercase font-bold tracking-wider">
                      {"Gig Application"}
                    </span>
                    <span className="font-label-sm text-label-sm bg-tertiary-fixed text-on-tertiary-fixed px-2 py-0.2 rounded-full font-bold flex items-center gap-0.5">
                      <MaterialIcon className="material-symbols-outlined text-[11px]">
                        {"verified"}
                      </MaterialIcon>
                      {" Verified Guild"}
                    </span>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface font-extrabold">
                    {"40 Diwali Clay Diya Carving"}
                  </h3>
                </div>
              </div>
              <button id="close-modal-btn" type="button" aria-label="Close modal" className="w-9 h-9 rounded-full bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant active:scale-90 transition-transform">
                <MaterialIcon className="material-symbols-outlined text-[20px]">
                  {"close"}
                </MaterialIcon>
              </button>
            </div>
            <div className="p-5 flex flex-col gap-4 text-left">
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-surface-container-lowest shadow-sm border border-surface-container-high/60">
                <div>
                  <span className="font-label-sm text-label-sm text-on-surface-variant block">
                    {"Cooperative Guild"}
                  </span>
                  <span className="font-label-lg text-label-lg font-bold text-on-surface">
                    {"Ramanagara Potter Collective"}
                  </span>
                  <span className="font-body-sm text-body-sm text-secondary flex items-center gap-1 mt-0.5">
                    <MaterialIcon className="material-symbols-outlined text-[15px]">
                      {"location_on"}
                    </MaterialIcon>
                    {" 3.2 km away • Athani Hub"}
                  </span>
                </div>
                <div className="text-right">
                  <span className="font-label-sm text-label-sm text-on-surface-variant block">
                    {"Est. Total Payout"}
                  </span>
                  <span className="font-headline-sm text-headline-sm font-extrabold text-primary">
                    {"₹2,800"}
                  </span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant block">
                    {"₹350/hr × 8 hrs"}
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-2 rounded-2xl bg-surface-container-low p-3.5">
                <h4 className="font-label-md text-label-md font-bold text-on-surface flex items-center gap-1.5">
                  <MaterialIcon className="material-symbols-outlined text-primary text-[18px]">
                    {"assignment"}
                  </MaterialIcon>
                  {" Assignment Brief"}
                </h4>
                <ul className="flex flex-col gap-1.5 text-body-sm text-on-surface-variant font-body-sm">
                  <li className="flex items-start gap-2">
                    <MaterialIcon className="material-symbols-outlined text-[16px] text-primary shrink-0 mt-0.5">
                      {"schedule"}
                    </MaterialIcon>
                    <span className="">
                      <strong>
                        {"Timeframe:"}
                      </strong>
                      {" 2 Days Batch (Oct 24 - Oct 25) • Flexible Afternoon shift"}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <MaterialIcon className="material-symbols-outlined text-[16px] text-primary shrink-0 mt-0.5">
                      {"draw"}
                    </MaterialIcon>
                    <span className="">
                      <strong>
                        {"Deliverable:"}
                      </strong>
                      {" 40 hand-carved edge rim motifs on leather-hard terracotta diyas"}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <MaterialIcon className="material-symbols-outlined text-[16px] text-primary shrink-0 mt-0.5">
                      {"inventory"}
                    </MaterialIcon>
                    <span className="">
                      <strong>
                        {"Materials & Tools:"}
                      </strong>
                      {" Clay diyas provided on-site or home drop-off available"}
                    </span>
                  </li>
                </ul>
              </div>
              <div className="p-3.5 rounded-2xl bg-tertiary-fixed/30 text-on-tertiary-fixed-variant flex flex-col gap-1.5 border border-tertiary/20">
                <div className="flex items-center gap-2">
                  <MaterialIcon className="material-symbols-outlined text-tertiary text-[20px]">
                    {"verified_user"}
                  </MaterialIcon>
                  <span className="font-label-md text-label-md font-bold text-tertiary">
                    {"100% Escrow Secured Guarantee"}
                  </span>
                </div>
                <p className="font-body-sm text-body-sm leading-snug">
                  {"₹2,800 is already deposited into Craftora Escrow by the guild. Funds are directly released to your verified UPI immediately upon batch quality check. 0% platform deductions."}
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <span className="font-label-md text-label-md font-bold text-on-surface">
                  {"Select Work Location"}
                </span>
                <div className="desktop-gig-grid grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label className="flex items-start gap-2.5 p-3 rounded-xl bg-surface-container-lowest border border-primary/40 cursor-pointer shadow-sm">
                    <input type="radio" name="work-location" defaultValue="kiln" defaultChecked={true} className="accent-primary mt-1 w-4 h-4" />
                    <div>
                      <span className="font-label-md text-label-md font-bold text-on-surface block">
                        {"Co-op Kiln Studio"}
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant block">
                        {"Ramanagara Hub (3.2 km)"}
                      </span>
                    </div>
                  </label>
                  <label className="flex items-start gap-2.5 p-3 rounded-xl bg-surface-container-lowest border border-surface-container-high cursor-pointer shadow-sm">
                    <input type="radio" name="work-location" defaultValue="home" className="accent-primary mt-1 w-4 h-4" />
                    <div>
                      <span className="font-label-md text-label-md font-bold text-on-surface block">
                        {"Home Delivery"}
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant block">
                        {"Batch drop-off (+₹100 transit)"}
                      </span>
                    </div>
                  </label>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <span className="font-label-md text-label-md font-bold text-on-surface">
                  {"Voice Note for Guild Master (Optional)"}
                </span>
                <div className="p-3 rounded-xl bg-surface-container-low flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <button type="button" id="record-voice-btn" className="px-3 py-1.5 rounded-lg bg-surface-container-high text-primary font-label-sm text-label-sm font-bold flex items-center gap-1.5 active:scale-95 transition-transform">
                      <MaterialIcon className="material-symbols-outlined text-[16px]">
                        {"mic"}
                      </MaterialIcon>
                      <span className="">
                        {"Record Kannada / Hindi Note"}
                      </span>
                    </button>
                    <span className="font-label-sm text-label-sm text-tertiary font-bold flex items-center gap-1">
                      <MaterialIcon className="material-symbols-outlined text-[14px]">
                        {"check_circle"}
                      </MaterialIcon>
                      {" Ready"}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-surface-container-lowest border border-surface-container flex items-center gap-2">
                    <MaterialIcon className="material-symbols-outlined text-primary text-[18px]">
                      {"graphic_eq"}
                    </MaterialIcon>
                    <span className="font-body-sm text-body-sm text-on-surface-variant italic truncate">
                      {"Voice note: \"I have 5 years experience carving temple diyas\""}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-secondary-fixed/30 text-on-secondary-fixed">
                <div className="flex items-center gap-2">
                  <MaterialIcon className="material-symbols-outlined text-[20px] text-secondary">
                    {"account_balance"}
                  </MaterialIcon>
                  <div className="flex flex-col">
                    <span className="font-label-sm text-label-sm font-bold">
                      {"Payout Recipient"}
                    </span>
                    <span className="font-body-sm text-body-sm">
                      {"Lakshmi M. • UPI: lakshmi@oksbi"}
                    </span>
                  </div>
                </div>
                <span className="font-label-sm text-label-sm bg-surface-container-lowest text-tertiary font-bold px-2 py-0.5 rounded-md">
                  {"Verified"}
                </span>
              </div>
              <div className="flex flex-col gap-2 pt-2">
                <div id="gig-accepted-banner" className="hidden p-3.5 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed flex flex-col gap-2 border border-tertiary/20 animate-fadeIn">
                  <div className="flex items-start gap-2">
                    <MaterialIcon className="material-symbols-outlined text-[22px] text-on-tertiary-fixed shrink-0">
                      {"task_alt"}
                    </MaterialIcon>
                    <div className="flex flex-col">
                      <span className="font-label-md text-label-md font-bold">
                        {"✓ Gig Added to Artisan Home Schedule & Orders"}
                      </span>
                      <span className="font-body-sm text-body-sm text-on-tertiary-fixed-variant">
                        {"Shift locked: 1:00 PM – 5:00 PM (Oct 24-25) • Escrow ₹2,800 reserved"}
                      </span>
                    </div>
                  </div>
                  <a href="#" data-path="artisan-hub" className="w-full min-h-[44px] rounded-xl bg-primary text-on-primary font-label-md text-label-md flex items-center justify-center gap-1.5 shadow-sm active:scale-98 transition-all">
                    <MaterialIcon className="material-symbols-outlined text-[18px]">
                      {"cottage"}
                    </MaterialIcon>
                    {"Open Artisan Home Dashboard →"}
                  </a>
                </div>
                <button type="button" id="confirm-gig-btn" className="w-full min-h-[52px] rounded-xl bg-primary text-on-primary font-headline-sm text-headline-sm flex items-center justify-center gap-2 shadow-lg active:scale-98 transition-transform">
                  <MaterialIcon className="material-symbols-outlined text-[22px]">
                    {"lock_open"}
                  </MaterialIcon>
                  <span className="">
                    {"Confirm & Accept Gig (Lock ₹2,800)"}
                  </span>
                </button>
                <button type="button" id="cancel-modal-btn" className="w-full min-h-[44px] rounded-xl bg-transparent text-secondary font-label-md text-label-md flex items-center justify-center hover:bg-surface-container active:scale-98 transition-all">
                  {"Decline / Close"}
                </button>
              </div>
            </div>
          </div>
        </div>
        <div id="gig-toast" className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-inverse-surface text-inverse-on-surface px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 transition-all duration-300 opacity-0 pointer-events-none max-w-sm w-[90%]">
          <div className="flex items-start gap-2.5 w-full">
            <MaterialIcon className="material-symbols-outlined text-tertiary-fixed text-[24px] shrink-0 mt-0.5">
              {"check_circle"}
            </MaterialIcon>
            <div className="flex flex-col flex-1">
              <div className="flex items-center justify-between">
                <span className="font-label-md text-label-md font-bold text-inverse-on-surface">
                  {"Gig Accepted!"}
                </span>
                <span className="font-label-sm text-label-sm bg-tertiary-fixed/30 text-tertiary-fixed px-2 py-0.5 rounded-full font-bold">
                  {"Synced to Home"}
                </span>
              </div>
              <span className="font-body-sm text-body-sm opacity-90 text-inverse-on-surface mt-0.5">
                {"Added to your active orders & schedule."}
              </span>
              <a href="#" data-path="artisan-hub" id="toast-view-home-btn" className="mt-2 inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm font-bold shadow-sm active:scale-95 transition-transform w-full">
                <MaterialIcon className="material-symbols-outlined text-[16px]">
                  {"cottage"}
                </MaterialIcon>
                {"View in Artisan Home Schedule →"}
              </a>
            </div>
          </div>
        </div>
      </main>
      <BottomNavigation variant="artisan" />
      {"\n\n"}
    </StitchScreen>
  );
}


