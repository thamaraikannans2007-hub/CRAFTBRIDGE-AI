import { StitchScreen } from "../../layouts/StitchScreen";
import { MaterialIcon } from "../../components/MaterialIcon";
import { ImageWithFallback } from "../../components/ImageWithFallback";
import craftbridgeLogo from "../../assets/craftbridge-logo.jpeg";
import { AccountMenu } from "../../components/AccountMenu";

export default function StockUpdatePage() {
  return (
    <StitchScreen id="voice-stock-update" bodyClassName="bg-surface text-on-surface min-h-[884px] flex flex-col antialiased">
      <header className="fixed top-0 inset-x-0 z-50 bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(44,24,16,0.04)] pt-safe">
        <div className="h-16 px-margin-mobile flex items-center justify-between gap-space-sm">
          <div className="flex items-center gap-space-sm min-w-0">
            <button aria-label="Go Back" className="w-11 h-11 rounded-full flex items-center justify-center text-on-surface hover:bg-surface-container active:scale-95 transition-all shrink-0" type="button">
              <MaterialIcon className="material-symbols-outlined text-[24px]">
                {"arrow_back"}
              </MaterialIcon>
            </button>
            <ImageWithFallback alt="Craftora Logo" className="h-7 w-auto object-contain shrink-0" src={craftbridgeLogo} />
            <h1 className="font-headline-sm text-headline-sm text-on-surface truncate min-w-0">
              {"Voice Voice To Listing Creator"}
            </h1>
          </div>
          <div className="flex items-center gap-space-xs shrink-0">
            <button aria-label="Audio playback or translation" className="w-11 h-11 rounded-full flex items-center justify-center text-primary hover:bg-secondary-container/40 transition-colors" type="button">
              <MaterialIcon className="material-symbols-outlined text-[24px]">
                {"volume_up"}
              </MaterialIcon>
            </button>
            <AccountMenu roleHint="artisan" />
          </div>
        </div>
      </header>
      <main className="flex-1 flex flex-col relative w-full pt-16 pb-safe bg-surface">
        <div className="flex flex-col w-full px-margin-mobile pb-8 gap-y-space-md">
          {"\n"}
          {"\n"}
          <div className="flex flex-col pt-space-xs gap-y-1">
            {"\n"}
            <div className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-secondary-container/60 text-on-secondary-container">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[16px] text-primary">
                {"inventory_2"}
              </MaterialIcon>
              {"\n"}
              <span className="font-label-sm text-label-sm uppercase tracking-wider">
                {"Voice Inventory Assistant"}
              </span>
              {"\n"}
            </div>
            {"\n"}
            <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface">
              {"Update Stock with Voice"}
            </h2>
            {"\n"}
            <p className="font-body-md text-body-md text-secondary">
              {"Simply tell us what you made today in your own language."}
            </p>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="w-full bg-surface-container-low rounded-xl p-space-sm shadow-sm flex items-center gap-space-sm">
            {"\n"}
            <div className="relative w-20 h-20 rounded-lg overflow-hidden shrink-0 bg-surface-container">
              {"\n"}
              <ImageWithFallback alt="Terracotta Water Pot" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida/AEtjO1WZNUTHVpBAGVxKRScHlUeCaeocNiZAlcGJ15LQZDr0w0y5NRbhFqQ8PU8ZNnenwUEXeaoXYcpnISnPr_ieZ2p3CXg1x_7uZgwHsrlW7TVdZwTaJInyApjLcX742-n83wKSAJteucp5khFHw-Ow9FOX0snW5lAeVr2AEmf8Y0V3Acc5A-kbwHvlhXwxMyiDp86x3eMN_ol5PFIQPD_Px_RnguocNhtHod6Psf_WQ5ghFLu3duXN8d_u" />
              {"\n"}
              <div className="absolute bottom-1 right-1 bg-on-surface/75 backdrop-blur-sm px-1.5 py-0.5 rounded text-[10px] font-bold text-inverse-on-surface">
                {"\n        POTTERY\n      "}
              </div>
              {"\n"}
            </div>
            {"\n"}
            <div className="flex flex-col min-w-0 flex-1 justify-center">
              {"\n"}
              <div className="flex items-center justify-between gap-1">
                {"\n"}
                <h3 className="font-headline-sm text-headline-sm text-on-surface truncate">
                  {"Traditional Terracotta Water Pot"}
                </h3>
                {"\n"}
              </div>
              {"\n"}
              <p className="font-label-sm text-label-sm text-outline mt-0.5">
                {"SKU: CB-8841"}
              </p>
              {"\n"}
              <div className="flex items-center gap-2 mt-1.5">
                {"\n"}
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-surface-variant font-label-md text-label-md text-on-surface-variant">
                  {"\n          Stock: 12 units\n        "}
                </span>
                {"\n"}
                <span className="font-label-md text-label-md text-primary font-bold">
                  {"₹899"}
                </span>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="w-full rounded-2xl bg-gradient-to-b from-surface-container to-surface-container-low p-space-lg flex flex-col items-center text-center shadow-md relative overflow-hidden">
            {"\n"}
            {"\n"}
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-64 h-64 bg-primary-fixed/30 rounded-full blur-3xl pointer-events-none" />
            {"\n"}
            {"\n"}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface shadow-sm mb-space-md z-10">
              {"\n"}
              <span className="relative flex h-2.5 w-2.5">
                {"\n"}
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                {"\n"}
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary" />
                {"\n"}
              </span>
              {"\n"}
              <span className="font-label-md text-label-md text-on-surface font-semibold">
                {"Listening in Kannada & Hindi..."}
              </span>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="relative my-2 flex items-center justify-center">
              {"\n"}
              <div className="absolute w-28 h-28 rounded-full bg-primary/10 animate-pulse" />
              {"\n"}
              <div className="absolute w-24 h-24 rounded-full bg-primary/20" />
              {"\n"}
              <button aria-label="Microphone recording active" className="relative z-10 w-voice-touch-min h-voice-touch-min rounded-full bg-primary text-on-primary shadow-xl flex items-center justify-center active:scale-95 transition-transform duration-200" id="micButton" type="button">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[36px]" style={{"fontVariationSettings": "'FILL' 1"}}>
                  {"mic"}
                </MaterialIcon>
                {"\n"}
              </button>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="flex items-center justify-center gap-1.5 h-8 my-space-sm z-10" id="waveform">
              {"\n"}
              <div className="w-1.5 bg-primary rounded-full animate-bounce h-3" style={{"animationDelay": "0.1s"}} />
              {"\n"}
              <div className="w-1.5 bg-primary-container rounded-full animate-bounce h-5" style={{"animationDelay": "0.3s"}} />
              {"\n"}
              <div className="w-1.5 bg-tertiary rounded-full animate-bounce h-7" style={{"animationDelay": "0.15s"}} />
              {"\n"}
              <div className="w-1.5 bg-primary rounded-full animate-bounce h-6" style={{"animationDelay": "0.4s"}} />
              {"\n"}
              <div className="w-1.5 bg-tertiary-container rounded-full animate-bounce h-8" style={{"animationDelay": "0.25s"}} />
              {"\n"}
              <div className="w-1.5 bg-primary rounded-full animate-bounce h-5" style={{"animationDelay": "0.35s"}} />
              {"\n"}
              <div className="w-1.5 bg-primary-container rounded-full animate-bounce h-3" style={{"animationDelay": "0.05s"}} />
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="w-full bg-surface-container-lowest rounded-xl p-space-sm shadow-sm mt-1 z-10 text-left flex items-start gap-2.5">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-primary text-[22px] shrink-0 mt-0.5">
                {"format_quote"}
              </MaterialIcon>
              {"\n"}
              <div className="flex flex-col">
                {"\n"}
                <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">
                  {"Voice Transcribed"}
                </span>
                {"\n"}
                <p className="font-body-md text-body-md text-on-surface italic font-medium mt-0.5">
                  {"\n          \"I made 10 new terracotta pots this morning on the wheel.\"\n        "}
                </p>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="w-full bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-sm">
            {"\n"}
            <div className="flex items-center justify-between">
              {"\n"}
              <div className="flex items-center gap-1.5">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[20px] text-tertiary" style={{"fontVariationSettings": "'FILL' 1"}}>
                  {"auto_awesome"}
                </MaterialIcon>
                {"\n"}
                <h3 className="font-headline-sm text-headline-sm text-on-surface">
                  {"AI Understood"}
                </h3>
                {"\n"}
              </div>
              {"\n"}
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm font-bold">
                {"\n        99% Match\n      "}
              </span>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="flex flex-col divide-y divide-surface-container rounded-lg bg-surface-container-low p-space-sm gap-2">
              {"\n"}
              <div className="flex items-center justify-between pt-1">
                {"\n"}
                <span className="font-body-sm text-body-sm text-secondary">
                  {"Detected Item"}
                </span>
                {"\n"}
                <span className="font-label-md text-label-md text-on-surface text-right font-bold truncate max-w-[200px]">
                  {"Water Pot (Clay)"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <div className="flex items-center justify-between pt-2">
                {"\n"}
                <span className="font-body-sm text-body-sm text-secondary">
                  {"Previous Stock"}
                </span>
                {"\n"}
                <span className="font-label-md text-label-md text-on-surface">
                  {"12 units"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <div className="flex items-center justify-between pt-2">
                {"\n"}
                <span className="font-body-sm text-body-sm text-secondary">
                  {"Quantity Added"}
                </span>
                {"\n"}
                <span className="font-label-md text-label-md text-primary font-bold">
                  {"+10 units"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <div className="flex items-center justify-between pt-2">
                {"\n"}
                <span className="font-body-sm text-body-sm text-secondary font-semibold">
                  {"New Total Stock"}
                </span>
                {"\n"}
                <div className="inline-flex items-center gap-1 bg-tertiary-container/20 px-2 py-0.5 rounded">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[16px] text-tertiary">
                    {"check_circle"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="font-label-lg text-label-lg text-tertiary font-extrabold">
                    {"22 units"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              <div className="flex items-center justify-between pt-2">
                {"\n"}
                <span className="font-body-sm text-body-sm text-secondary">
                  {"Stock Value Increase"}
                </span>
                {"\n"}
                <span className="font-label-md text-label-md text-on-surface font-semibold">
                  {"+₹8,990"}
                </span>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="flex flex-col gap-space-xs pt-1">
            {"\n"}
            <button className="w-full h-[52px] px-4 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg flex items-center justify-center gap-2 shadow-md hover:opacity-95 active:scale-[0.98] transition-all" id="confirmBtn" type="button">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[22px]">
                {"check"}
              </MaterialIcon>
              {"\n"}
              <span className="">
                {"Confirm Stock Update"}
              </span>
              {"\n"}
            </button>
            {"\n"}
            <button className="w-full h-[48px] px-4 rounded-xl bg-surface-container text-on-surface font-label-md text-label-md flex items-center justify-center gap-2 hover:bg-surface-variant active:scale-[0.98] transition-all" id="retryBtn" type="button">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[20px] text-secondary">
                {"mic"}
              </MaterialIcon>
              {"\n"}
              <span className="">
                {"Re-speak or Edit"}
              </span>
              {"\n"}
            </button>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="flex items-start gap-2.5 px-3 py-2.5 rounded-lg bg-surface-container-high/60">
            {"\n"}
            <MaterialIcon className="material-symbols-outlined text-[20px] text-tertiary shrink-0 mt-0.5">
              {"sync"}
            </MaterialIcon>
            {"\n"}
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {"Inventory will automatically sync across Craftora, Amazon, and Flipkart."}
            </p>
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


