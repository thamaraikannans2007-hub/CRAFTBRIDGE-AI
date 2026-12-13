import { StitchScreen } from "../../layouts/StitchScreen";
import { MaterialIcon } from "../../components/MaterialIcon";
import { ImageWithFallback } from "../../components/ImageWithFallback";
import { BottomNavigation } from "../../components/BottomNavigation";
import { AccountMenu } from "../../components/AccountMenu";
import craftbridgeLogo from "../../assets/craftbridge-logo.jpeg";
import lakshmiPotter from "../../assets/lakshmi-potter.jpeg";

interface VoiceAssistantPageProps {
  role?: "artisan" | "customer";
}

export default function VoiceAssistantPage({ role = "artisan" }: VoiceAssistantPageProps) {
  const isArtisan = role === "artisan";
  return (
    <StitchScreen id={isArtisan ? "artisan-sahayak" : "buyer-sahayak"} bodyClassName="bg-surface text-on-surface min-h-[884px] flex flex-col overflow-x-clip antialiased">
      <header className="fixed top-0 inset-x-0 z-50 bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(44,24,16,0.04)] pt-safe">
        <div className="h-16 px-margin-mobile flex items-center justify-between gap-space-sm">
          <div className="flex items-center gap-space-sm min-w-0">
            <ImageWithFallback alt="Craftora Logo" className="h-8 w-auto object-contain shrink-0" src={craftbridgeLogo} />
            <div className="flex flex-col min-w-0">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary truncate leading-none mb-0.5">
                {"Craftora"}
              </span>
              <span className="font-headline-sm text-headline-sm text-on-surface truncate leading-tight">
                {"Voice Ai Assistant"}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-space-xs shrink-0">
            <button aria-label="Voice Assistive Input" className="w-11 h-11 rounded-full flex items-center justify-center text-primary hover:bg-secondary-container/40 transition-colors" type="button">
              <MaterialIcon className="material-symbols-outlined text-[24px]">
                {"mic"}
              </MaterialIcon>
            </button>
            <AccountMenu roleHint={isArtisan ? "artisan" : "customer"} avatarSrc={isArtisan ? lakshmiPotter : craftbridgeLogo} />
          </div>
        </div>
      </header>
      <main className="flex-1 flex flex-col relative w-full pt-16 pb-28 bg-surface">
        <div className="flex flex-col w-full">
          {"\n"}
          {"\n"}
          <div className="px-margin-mobile pt-space-md pb-space-sm">
            {"\n"}
            <div className="bg-surface-container-low rounded-xl p-space-md shadow-sm relative overflow-hidden">
              {"\n"}
              <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-primary/10 rounded-full blur-xl pointer-events-none" />
              {"\n"}
              <div className="flex items-center gap-space-sm relative z-10">
                {"\n"}
                <div className="w-12 h-12 rounded-xl bg-primary text-on-primary flex items-center justify-center shadow-md shrink-0">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[28px]" style={{"fontVariationSettings": "'FILL' 1"}}>
                    {"smart_toy"}
                  </MaterialIcon>
                  {"\n"}
                </div>
                {"\n"}
                <div className="flex flex-col min-w-0">
                  {"\n"}
                  <div className="flex items-center gap-space-xs">
                    {"\n"}
                    <h1 className="font-headline-md text-headline-md text-on-surface truncate">
                      {"Craftora Sahayak"}
                    </h1>
                    {"\n"}
                    <span className="px-2 py-0.5 rounded-full bg-tertiary/15 text-tertiary font-label-sm text-label-sm shrink-0">
                      {"AI Active"}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                  <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                      {isArtisan ? "Your personal voice-powered artisan business advisor" : "Your personal voice-powered craft discovery assistant"}
                  </p>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="mt-space-md pt-space-sm bg-surface-container rounded-lg p-space-sm flex items-center justify-between">
                {"\n"}
                <div className="flex flex-col items-center flex-1 min-w-0">
                  {"\n"}
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                    {"Revenue"}
                  </span>
                  {"\n"}
                  <span className="font-label-lg text-label-lg text-primary truncate">
                    {"₹24,500"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <div className="w-px h-6 bg-outline-variant/40" />
                {"\n"}
                <div className="flex flex-col items-center flex-1 min-w-0">
                  {"\n"}
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                    {"Orders"}
                  </span>
                  {"\n"}
                  <span className="font-label-lg text-label-lg text-on-surface truncate">
                    {"34"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <div className="w-px h-6 bg-outline-variant/40" />
                {"\n"}
                <div className="flex flex-col items-center flex-1 min-w-0">
                  {"\n"}
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                    {"Rating"}
                  </span>
                  {"\n"}
                  <div className="flex items-center gap-0.5">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[14px] text-primary" style={{"fontVariationSettings": "'FILL' 1"}}>
                      {"star"}
                    </MaterialIcon>
                    {"\n"}
                    <span className="font-label-lg text-label-lg text-on-surface">
                      {"4.8"}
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
          </div>
          {"\n"}
          {"\n"}
          <div className="w-full overflow-x-auto py-space-xs px-margin-mobile flex gap-space-xs no-scrollbar items-center">
            {"\n"}
            <button className="shrink-0 px-3.5 py-2 rounded-full bg-surface-container hover:bg-secondary-container/60 active:scale-95 transition-all flex items-center gap-1.5 text-on-surface text-left" type="button">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[16px] text-primary">
                {"trending_up"}
              </MaterialIcon>
              {"\n"}
              <span className="font-body-sm text-body-sm">
                {"Which product sells the most?"}
              </span>
              {"\n"}
            </button>
            {"\n"}
            <button className="shrink-0 px-3.5 py-2 rounded-full bg-surface-container hover:bg-secondary-container/60 active:scale-95 transition-all flex items-center gap-1.5 text-on-surface text-left" type="button">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[16px] text-primary">
                {"inventory_2"}
              </MaterialIcon>
              {"\n"}
              <span className="font-body-sm text-body-sm">
                {"How much stock do I have?"}
              </span>
              {"\n"}
            </button>
            {"\n"}
            <button className="shrink-0 px-3.5 py-2 rounded-full bg-surface-container hover:bg-secondary-container/60 active:scale-95 transition-all flex items-center gap-1.5 text-on-surface text-left" type="button">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[16px] text-primary">
                {"celebration"}
              </MaterialIcon>
              {"\n"}
              <span className="font-body-sm text-body-sm">
                {"What should I make for Diwali?"}
              </span>
              {"\n"}
            </button>
            {"\n"}
            <button className="shrink-0 px-3.5 py-2 rounded-full bg-surface-container hover:bg-secondary-container/60 active:scale-95 transition-all flex items-center gap-1.5 text-on-surface text-left" type="button">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[16px] text-primary">
                {"store"}
              </MaterialIcon>
              {"\n"}
              <span className="font-body-sm text-body-sm">
                {"Where are bulk buyers looking?"}
              </span>
              {"\n"}
            </button>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="px-margin-mobile py-space-sm flex flex-col gap-space-md" id="conversation-container">
            {"\n"}
            {"\n"}
            <div className="flex flex-col items-end w-full">
              {"\n"}
              <div className="flex items-end gap-space-xs max-w-[88%]">
                {"\n"}
                <div className="flex flex-col items-end">
                  {"\n"}
                  <div className="bg-primary text-on-primary rounded-2xl rounded-br-xs p-space-md shadow-md flex flex-col gap-space-xs">
                    {"\n"}
                    <div className="flex items-center gap-space-sm">
                      {"\n"}
                      <button className="w-10 h-10 rounded-full bg-on-primary/20 text-on-primary flex items-center justify-center shrink-0 active:scale-90 transition-transform" id="voice-playback-btn" type="button">
                        {"\n"}
                        <MaterialIcon className="material-symbols-outlined text-[24px]" id="play-icon">
                          {"play_arrow"}
                        </MaterialIcon>
                        {"\n"}
                      </button>
                      {"\n"}
                      <div className="flex flex-col">
                        {"\n"}
                        <p className="font-body-md text-body-md font-medium text-on-primary">
                          {"“Which product is selling the most this month?”"}
                        </p>
                        {"\n"}
                        <div className="flex items-center gap-1.5 mt-1">
                          {"\n"}
                          {"\n"}
                          <div className="flex items-center gap-0.5 h-3">
                            {"\n"}
                            <span className="w-0.5 h-2 bg-on-primary/70 rounded-full animate-pulse" />
                            {"\n"}
                            <span className="w-0.5 h-3 bg-on-primary rounded-full" />
                            {"\n"}
                            <span className="w-0.5 h-1.5 bg-on-primary/70 rounded-full" />
                            {"\n"}
                            <span className="w-0.5 h-3.5 bg-on-primary rounded-full animate-pulse" />
                            {"\n"}
                            <span className="w-0.5 h-2 bg-on-primary/80 rounded-full" />
                            {"\n"}
                            <span className="w-0.5 h-1 bg-on-primary/50 rounded-full" />
                            {"\n"}
                          </div>
                          {"\n"}
                          <span className="font-label-sm text-label-sm text-on-primary/80">
                            {"0:06"}
                          </span>
                          {"\n"}
                        </div>
                        {"\n"}
                      </div>
                      {"\n"}
                    </div>
                    {"\n"}
                    <div className="pt-space-xs mt-0.5 flex items-center justify-between text-on-primary/75">
                      {"\n"}
                      <span className="font-label-sm text-label-sm flex items-center gap-1">
                        {"\n"}
                        <MaterialIcon className="material-symbols-outlined text-[13px]">
                          {"translate"}
                        </MaterialIcon>
                        {"\n                Translated from Kannada\n              "}
                      </span>
                      {"\n"}
                      <span className="font-label-sm text-label-sm">
                        {"10:24 AM"}
                      </span>
                      {"\n"}
                    </div>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
                <ImageWithFallback className="w-8 h-8 rounded-full object-cover shadow-sm shrink-0 mb-1" data-alt="Warm portrait photograph of Lakshmi, a confident smiling South Asian female artisan potter in her early forties wearing a clean traditional cotton sari, soft terracotta lighting in her natural workshop studio." src="https://lh3.googleusercontent.com/aida/ALJJyrAZ18OeXgIWoIa6zo-nopUonLOOgKlfB55YLwlaUIvAeT0Eho06gX0S8Yf5no2333oa3NCUVQIeWB0YmcLb-WxzAANq2gA6t_ML_mpzwHB4eFPPl3ViaG9Jzjy5Sm8LdMBaHAb5J48OXkXBLxmj9mlZULfyjUI8gc6aC1u0vWIuQP36um36Fx-j11PPAxGvuOeuq3p9HickGpul0SYUJlhGVCR9O64LRTAyWnI-jA1Muas8lg0" />
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="flex flex-col items-start w-full">
              {"\n"}
              <div className="flex items-start gap-space-xs w-full max-w-[96%]">
                {"\n"}
                <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary flex items-center justify-center shrink-0 mt-1 shadow-sm">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[18px]">
                    {"smart_toy"}
                  </MaterialIcon>
                  {"\n"}
                </div>
                {"\n"}
                <div className="flex-1 min-w-0 flex flex-col gap-space-sm">
                  {"\n"}
                  <div className="bg-surface-container-lowest rounded-2xl rounded-tl-xs p-space-md shadow-md flex flex-col gap-space-sm">
                    {"\n"}
                    {"\n"}
                    <div className="flex items-start justify-between gap-space-xs">
                      {"\n"}
                      <div className="flex items-center gap-2">
                        {"\n"}
                        <div className="w-8 h-8 rounded-lg bg-secondary-fixed flex items-center justify-center text-[18px]">
                          {"\n                  🥇\n                "}
                        </div>
                        {"\n"}
                        <div>
                          {"\n"}
                          <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary">
                            {"#1 Top Performer"}
                          </span>
                          {"\n"}
                          <h2 className="font-headline-sm text-headline-sm text-on-surface">
                            {"Terracotta Lamp is your #1 Best Seller!"}
                          </h2>
                          {"\n"}
                        </div>
                        {"\n"}
                      </div>
                      {"\n"}
                    </div>
                    {"\n"}
                    {"\n"}
                    <div className="flex gap-space-sm items-center bg-surface-container-low rounded-xl p-space-sm">
                      {"\n"}
                      <ImageWithFallback className="w-16 h-16 rounded-lg object-cover shrink-0 shadow-sm" data-alt="Close up editorial studio shot of an artisanal handmade terracotta oil lamp with intricate organic perforations, warm ambient golden glow spilling through carved clay patterns, handcrafted warmth." src="https://lh3.googleusercontent.com/aida/ALJJyrCxyHtkhHqhb4tU3i-S0HquETPR9JmwxP6Hrg7HA3_l-OxVhsULVE0eV6RUeEI7i4va0DRbdNEOhtLfxLav3ChnfYL3zEqPpFWC6NL_DTZ5aeXAZHOxWVe8whAbXYMlVK-W2YfjnHfPQUY6rkpbfM3BAumvfJ8MZLR271BR4Ps2lpC8GVZ4wQD9wFb30pvqReAYYQ4gpl4uL_qlUm_I7EZ3RxcvibSdNoOIcXcptDOa6afB-0A" />
                      {"\n"}
                      <div className="flex flex-col min-w-0 flex-1">
                        {"\n"}
                        <span className="font-label-lg text-label-lg text-on-surface truncate">
                          {"Traditional Fired Clay Diya Lamp"}
                        </span>
                        {"\n"}
                        <span className="font-body-sm text-body-sm text-on-surface-variant">
                          {"Batch: Festive Clay Edition"}
                        </span>
                        {"\n"}
                        <div className="mt-1 flex items-center gap-1.5">
                          {"\n"}
                          <span className="px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm flex items-center gap-1">
                            {"\n"}
                            <MaterialIcon className="material-symbols-outlined text-[12px]">
                              {"warning"}
                            </MaterialIcon>
                            {"\n                    Low Stock: 4 left\n                  "}
                          </span>
                          {"\n"}
                        </div>
                        {"\n"}
                      </div>
                      {"\n"}
                    </div>
                    {"\n"}
                    {"\n"}
                    <div className="grid grid-cols-2 gap-space-xs mt-1">
                      {"\n"}
                      <div className="bg-surface-container p-space-sm rounded-xl flex flex-col">
                        {"\n"}
                        <span className="font-label-sm text-label-sm text-on-surface-variant">
                          {"Units Sold"}
                        </span>
                        {"\n"}
                        <div className="flex items-baseline gap-1 mt-0.5">
                          {"\n"}
                          <span className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface">
                            {"23"}
                          </span>
                          {"\n"}
                          <span className="font-label-sm text-label-sm text-tertiary">
                            {"+18% vs Sep"}
                          </span>
                          {"\n"}
                        </div>
                        {"\n"}
                        <span className="font-body-sm text-body-sm text-on-surface-variant/80 mt-0.5">
                          {"This month"}
                        </span>
                        {"\n"}
                      </div>
                      {"\n"}
                      <div className="bg-surface-container p-space-sm rounded-xl flex flex-col">
                        {"\n"}
                        <span className="font-label-sm text-label-sm text-on-surface-variant">
                          {"Revenue Made"}
                        </span>
                        {"\n"}
                        <div className="flex items-baseline gap-1 mt-0.5">
                          {"\n"}
                          <span className="font-headline-lg-mobile text-headline-lg-mobile text-primary">
                            {"₹6,900"}
                          </span>
                          {"\n"}
                        </div>
                        {"\n"}
                        <span className="font-body-sm text-body-sm text-tertiary mt-0.5 font-medium">
                          {"28% of total income"}
                        </span>
                        {"\n"}
                      </div>
                      {"\n"}
                    </div>
                    {"\n"}
                    <div className="flex items-center justify-between text-on-surface-variant text-label-sm font-label-sm pt-1">
                      {"\n"}
                      <span className="flex items-center gap-1">
                        {"\n"}
                        <MaterialIcon className="material-symbols-outlined text-[14px] text-tertiary">
                          {"verified"}
                        </MaterialIcon>
                        {"\n                Verified Sales Ledger data\n              "}
                      </span>
                      {"\n"}
                      <span className="">
                        {"10:24 AM"}
                      </span>
                      {"\n"}
                    </div>
                    {"\n"}
                  </div>
                  {"\n"}
                  {"\n"}
                  <div className="bg-surface-container-lowest rounded-2xl p-space-md shadow-md flex flex-col gap-space-sm">
                    {"\n"}
                    <div className="flex items-center justify-between">
                      {"\n"}
                      <div className="flex items-center gap-space-xs">
                        {"\n"}
                        <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                          {"\n"}
                          <MaterialIcon className="material-symbols-outlined text-[18px]">
                            {"lightbulb"}
                          </MaterialIcon>
                          {"\n"}
                        </div>
                        {"\n"}
                        <span className="font-label-lg text-label-lg text-primary">
                          {"Actionable Advice"}
                        </span>
                        {"\n"}
                      </div>
                      {"\n"}
                      <span className="px-2 py-0.5 rounded-full bg-tertiary-container/30 text-on-tertiary-fixed-variant font-label-sm text-label-sm">
                        {"High Impact"}
                      </span>
                      {"\n"}
                    </div>
                    {"\n"}
                    <p className="font-body-md text-body-md text-on-surface">
                      {"\n              High festive demand detected in "}
                      <strong className="text-on-surface font-semibold">
                        {"Bengaluru boutique home stores"}
                      </strong>
                      {". We recommend firing "}
                      <strong className="text-primary font-semibold">
                        {"15–20 more Terracotta Lamps"}
                      </strong>
                      {" this week to maximize seasonal profit.\n            "}
                    </p>
                    {"\n"}
                    <div className="bg-surface-container-low rounded-xl p-space-sm flex items-center justify-between">
                      {"\n"}
                      <div className="flex flex-col">
                        {"\n"}
                        <span className="font-label-sm text-label-sm text-on-surface-variant">
                          {"Projected Upside"}
                        </span>
                        {"\n"}
                        <span className="font-headline-sm text-headline-sm text-tertiary">
                          {"+₹4,500 – ₹6,000"}
                        </span>
                        {"\n"}
                      </div>
                      {"\n"}
                      <button className="h-10 px-space-md rounded-xl bg-primary text-on-primary font-label-md text-label-md hover:bg-primary-container active:scale-95 transition-all flex items-center gap-1.5 shadow-sm" type="button">
                        {"\n"}
                        <MaterialIcon className="material-symbols-outlined text-[18px]">
                          {"add_task"}
                        </MaterialIcon>
                        {"\n"}
                        <span className="">
                          {"Queue in Studio"}
                        </span>
                        {"\n"}
                      </button>
                      {"\n"}
                    </div>
                    {"\n"}
                  </div>
                  {"\n"}
                  {"\n"}
                  <div className="flex items-center gap-space-xs">
                    {"\n"}
                    <button className="px-3 py-1.5 rounded-full bg-surface-container-high hover:bg-secondary-container/50 text-on-surface flex items-center gap-1.5 active:scale-95 transition-all" type="button">
                      {"\n"}
                      <MaterialIcon className="material-symbols-outlined text-[16px] text-primary" id="read-icon">
                        {"volume_up"}
                      </MaterialIcon>
                      {"\n"}
                      <span className="font-label-sm text-label-sm" id="read-text">
                        {"Listen in Kannada"}
                      </span>
                      {"\n"}
                    </button>
                    {"\n"}
                    <button className="px-3 py-1.5 rounded-full bg-surface-container-high hover:bg-secondary-container/50 text-on-surface-variant flex items-center gap-1 active:scale-95 transition-all" type="button">
                      {"\n"}
                      <MaterialIcon className="material-symbols-outlined text-[16px]">
                        {"share"}
                      </MaterialIcon>
                      {"\n"}
                      <span className="font-label-sm text-label-sm">
                        {"Share Report"}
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
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="sticky bottom-0 inset-x-0 bg-surface/95 backdrop-blur-md pt-space-xs pb-space-sm px-margin-mobile shadow-[0_-8px_20px_-6px_rgba(44,24,16,0.06)] z-20 mt-space-md">
            {"\n"}
            <div className="bg-surface-container-lowest rounded-2xl shadow-lg p-space-xs flex items-center justify-between gap-space-xs">
              {"\n"}
              {"\n"}
              <div className="flex-1 flex items-center gap-space-xs pl-space-sm">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[20px] text-outline">
                  {"search"}
                </MaterialIcon>
                {"\n"}
                <input className="w-full bg-transparent font-body-sm text-body-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none" id="user-input-box" placeholder="Tap to ask about sales, stock, pricing..." type="text" />
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="relative flex items-center justify-center shrink-0">
                {"\n"}
                {"\n"}
                <span className="absolute w-14 h-14 rounded-full bg-primary/20 animate-ping pointer-events-none opacity-75" id="pulse-ring" />
                {"\n"}
                <button aria-label="Tap to speak with Sahayak" className="relative w-12 h-12 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-[0_4px_14px_rgba(159,60,22,0.4)] active:scale-90 transition-all hover:bg-primary-container" id="main-mic-btn" type="button">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[24px]" id="mic-icon">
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
            <div className="flex items-center justify-center gap-1.5 mt-1.5">
              {"\n"}
              <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
              {"\n"}
              <p className="font-label-sm text-label-sm text-on-surface-variant text-center">
                {"\n        Sahayak understands Kannada, Hindi, Tamil & 9 more Indian languages\n      "}
              </p>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
        </div>
        {"\n"}
      </main>
      <BottomNavigation variant={isArtisan ? "artisan" : "buyer"} active="assistant" />
      {"\n\n"}
    </StitchScreen>
  );
}


