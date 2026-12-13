import { StitchScreen } from "../../layouts/StitchScreen";
import { MaterialIcon } from "../../components/MaterialIcon";
import { ImageWithFallback } from "../../components/ImageWithFallback";
import { BottomNavigation } from "../../components/BottomNavigation";
import { AccountMenu } from "../../components/AccountMenu";

export default function ProductAnalysisPage() {
  return (
    <StitchScreen id="product-analysis" bodyClassName="bg-surface text-on-surface font-body-md text-body-md flex flex-col min-h-[884px] antialiased selection:bg-secondary-container">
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
              <AccountMenu roleHint="artisan" />
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1 flex flex-col relative w-full pt-16 pb-28 px-margin-mobile bg-surface">
        <div className="flex flex-col w-full max-w-lg mx-auto gap-space-md">
          {"\n"}
          {"\n"}
          <div className="flex items-center justify-between pt-space-xs">
            {"\n"}
            <button aria-label="Go back" className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-colors active:scale-95 shadow-sm" type="button">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[20px]">
                {"arrow_back"}
              </MaterialIcon>
              {"\n"}
            </button>
            {"\n"}
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary-container/15 text-tertiary">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[15px] animate-pulse">
                {"cloud_sync"}
              </MaterialIcon>
              {"\n"}
              <span className="font-label-sm text-label-sm tracking-wide">
                {"Live AI Sahayak"}
              </span>
              {"\n"}
            </div>
            {"\n"}
            <button aria-label="Audio guide" className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-primary hover:bg-surface-container-high transition-colors active:scale-95 shadow-sm" type="button">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[20px]">
                {"volume_up"}
              </MaterialIcon>
              {"\n"}
            </button>
            {"\n"}
          </div>
          {"\n"}
          <div className="flex flex-col gap-1">
            {"\n"}
            <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface font-extrabold tracking-tight">
              {"Analyzing Your Product"}
            </h2>
            {"\n"}
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {"Craftora AI is weaving your craft story into a global catalog"}
            </p>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="relative w-full rounded-2xl bg-surface-container p-3.5 shadow-sm overflow-hidden">
            {"\n"}
            <div className="relative w-full h-64 rounded-xl overflow-hidden bg-surface-container-high flex items-center justify-center">
              {"\n"}
              <ImageWithFallback className="w-full h-full object-cover" data-alt="A meticulously handcrafted terracotta clay pot with rich relief floral engravings resting on a rustic wooden artisan workshop table bathed in gentle sunlit workshop ambiance with natural earthy clay tones." src="https://lh3.googleusercontent.com/aida/ALJJyrA9zFqSmRddGkjuFtNtHQHVDTDc6nCeLJjLtYhduv89_JFEce3mlW01dsr8s4xGKQ3JrDJOHCJ4irmejQvmRo-xrevzm_2LM0NZIGEuYigHTBRhK4iHEqKQmGcpQ9QX7gZDKkZ-iu1-Jcf5gXb-GoDnzyi0vc_20gAD2_GU9_u_tq26QLHIFDY32yJFI8UnNOwxBv6uWox2RRk_o2Y79IOg4AdKh0X8dh3zwIq7_Sp7LbiHvHI" />
              {"\n"}
              {"\n"}
              <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-transparent to-primary/20 pointer-events-none" />
              {"\n"}
              {"\n"}
              <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_12px_#bf542c] pointer-events-none animate-[scan_2.6s_ease-in-out_infinite]" style={{"animation": "scan 3s ease-in-out infinite alternate"}}>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="absolute top-3 left-3 right-3 flex flex-wrap gap-1.5 pointer-events-none">
                {"\n"}
                <div className="inline-flex items-center gap-1 bg-surface/90 backdrop-blur-md px-2.5 py-1 rounded-full shadow-sm">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[13px] text-tertiary">
                    {"check_circle"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="font-label-sm text-label-sm text-on-surface">
                    {"Visual Feature Lock"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              <div className="absolute bottom-3 inset-x-3 bg-surface/90 backdrop-blur-md rounded-xl p-2.5 flex items-center gap-2.5 shadow-sm">
                {"\n"}
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[18px]">
                    {"auto_awesome"}
                  </MaterialIcon>
                  {"\n"}
                </div>
                {"\n"}
                <div className="min-w-0 flex-1">
                  {"\n"}
                  <p className="font-label-sm text-label-sm text-primary uppercase font-bold tracking-wider">
                    {"Detected Motifs"}
                  </p>
                  {"\n"}
                  <p className="font-body-sm text-body-sm text-on-surface truncate font-semibold">
                    {"Wheel pottery • Terracotta clay • Relief floral engraving"}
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
          <div className="bg-surface-container rounded-2xl p-card-padding shadow-sm flex flex-col gap-3.5">
            {"\n"}
            <div className="flex items-center justify-between pb-1">
              {"\n"}
              <span className="font-label-md text-label-md text-on-surface-variant font-bold uppercase tracking-wider">
                {"AI Pipeline Verification"}
              </span>
              {"\n"}
              <span className="font-label-sm text-label-sm text-tertiary font-bold bg-tertiary-container/15 px-2 py-0.5 rounded-full">
                {"3 of 4 Complete"}
              </span>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="flex items-start gap-3">
              {"\n"}
              <div className="w-7 h-7 rounded-full bg-tertiary flex items-center justify-center text-on-tertiary shrink-0 mt-0.5 shadow-sm">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[16px]">
                  {"check"}
                </MaterialIcon>
                {"\n"}
              </div>
              {"\n"}
              <div className="min-w-0 flex-1">
                {"\n"}
                <h3 className="font-label-lg text-label-lg text-on-surface">
                  {"Understanding Product Image"}
                </h3>
                {"\n"}
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {"Surface texture, natural clay color profile, and vessel geometry indexed"}
                </p>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="flex items-start gap-3">
              {"\n"}
              <div className="w-7 h-7 rounded-full bg-tertiary flex items-center justify-center text-on-tertiary shrink-0 mt-0.5 shadow-sm">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[16px]">
                  {"check"}
                </MaterialIcon>
                {"\n"}
              </div>
              {"\n"}
              <div className="min-w-0 flex-1">
                {"\n"}
                <div className="flex items-center gap-1.5">
                  {"\n"}
                  <h3 className="font-label-lg text-label-lg text-on-surface">
                    {"Processing Voice Description"}
                  </h3>
                  {"\n"}
                  <span className="font-label-sm text-label-sm text-tertiary font-bold">
                    {"99.4% precision"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {"Artisan voice in Kannada dialect transcribed and culturally translated"}
                </p>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="flex items-start gap-3">
              {"\n"}
              <div className="w-7 h-7 rounded-full bg-tertiary flex items-center justify-center text-on-tertiary shrink-0 mt-0.5 shadow-sm">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[16px]">
                  {"check"}
                </MaterialIcon>
                {"\n"}
              </div>
              {"\n"}
              <div className="min-w-0 flex-1">
                {"\n"}
                <h3 className="font-label-lg text-label-lg text-on-surface">
                  {"Detecting Product Specifications"}
                </h3>
                {"\n"}
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {"Material: Terracotta clay • Technique: Wheel-thrown • Curing: 3 days kiln-fired"}
                </p>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="flex items-start gap-3 bg-secondary-container/40 p-2.5 rounded-xl">
              {"\n"}
              <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-on-primary shrink-0 mt-0.5 shadow-sm">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[16px] animate-spin">
                  {"progress_activity"}
                </MaterialIcon>
                {"\n"}
              </div>
              {"\n"}
              <div className="min-w-0 flex-1">
                {"\n"}
                <div className="flex items-center gap-2">
                  {"\n"}
                  <h3 className="font-label-lg text-label-lg text-primary font-bold">
                    {"Creating Smart Catalog"}
                  </h3>
                  {"\n"}
                  <span className="w-2 h-2 rounded-full bg-primary animate-ping" />
                  {"\n"}
                </div>
                {"\n"}
                <p className="font-body-sm text-body-sm text-on-secondary-container">
                  {"Synthesizing global SEO tags, heritage storyline, and fair-trade pricing..."}
                </p>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="flex items-center gap-3 bg-surface-container-low p-3.5 rounded-xl shadow-sm">
            {"\n"}
            <div className="w-9 h-9 rounded-full bg-tertiary/10 flex items-center justify-center text-tertiary shrink-0">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[20px]">
                {"verified_user"}
              </MaterialIcon>
              {"\n"}
            </div>
            {"\n"}
            <div className="min-w-0 flex-1">
              {"\n"}
              <p className="font-label-md text-label-md text-on-surface font-semibold">
                {"Artisan Fair-Trade Promise"}
              </p>
              {"\n"}
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                {"Zero commission fee. Your original studio craft story remains 100% authentic to your voice."}
              </p>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="flex flex-col gap-2.5 pt-1">
            {"\n"}
            <div className="flex items-center justify-between text-on-surface-variant">
              {"\n"}
              <span className="font-body-sm text-body-sm font-medium">
                {"Almost ready! Takes ~3 seconds"}
              </span>
              {"\n"}
              <span className="font-label-md text-label-md text-primary font-bold" id="progress-text">
                {"98%"}
              </span>
              {"\n"}
            </div>
            {"\n"}
            <div className="w-full h-2.5 bg-surface-container rounded-full overflow-hidden">
              {"\n"}
              <div className="h-full bg-primary rounded-full transition-all duration-700 ease-out" id="progress-bar" style={{"width": "98%"}} />
              {"\n"}
            </div>
            {"\n"}
            <button className="mt-2 w-full h-[52px] bg-primary text-on-primary font-label-lg text-label-lg rounded-xl flex items-center justify-center gap-2 shadow-md hover:bg-primary-container active:scale-[0.98] transition-all" type="button">
              {"\n"}
              <span className="">
                {"View Generated Catalog"}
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
      </main>
      <BottomNavigation variant="artisan" active="home" />
      {"\n\n"}
    </StitchScreen>
  );
}


