import { StitchScreen } from "../../layouts/StitchScreen";
import { MaterialIcon } from "../../components/MaterialIcon";
import { ImageWithFallback } from "../../components/ImageWithFallback";
import { BottomNavigation } from "../../components/BottomNavigation";
import { AccountMenu } from "../../components/AccountMenu";
import craftbridgeLogo from "../../assets/craftbridge-logo.jpeg";

export default function ConversationPage() {
  return (
    <StitchScreen id="buyer-conversations" bodyClassName="bg-surface text-on-surface min-h-[884px] flex flex-col antialiased">
      <header className="fixed top-0 inset-x-0 z-50 bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(44,24,16,0.04)] pt-safe">
        <div className="h-16 px-margin-mobile flex items-center justify-between gap-space-xs">
          <a aria-label="CraftBridge AI Language & Onboarding" className="flex items-center gap-2 min-w-0 hover:opacity-90 transition-opacity" data-path="language-onboarding" href="../1fbf9751470c42f3aa9e9cee9d17ac96/index.html">
            <ImageWithFallback alt="CraftBridge AI Logo" className="h-8 w-8 rounded-lg object-cover shrink-0 shadow-sm" src={craftbridgeLogo} />
            <div className="flex flex-col min-w-0">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary truncate leading-none mb-0.5">
                {"CraftBridge AI"}
              </span>
              <span className="text-[16px] font-bold text-on-surface truncate leading-tight">
                {"Conversations & Orders"}
              </span>
            </div>
          </a>
          <div className="flex items-center gap-1 shrink-0">
            <a aria-label="Language & Onboarding" className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-secondary-container/40 hover:text-primary transition-colors" data-path="language-onboarding" href="../1fbf9751470c42f3aa9e9cee9d17ac96/index.html" title="Language & Onboarding">
              <MaterialIcon className="material-symbols-outlined text-[20px]">
                {"translate"}
              </MaterialIcon>
            </a>
            <a aria-label="Voice Assistive Input" className="w-9 h-9 rounded-full flex items-center justify-center text-primary hover:bg-secondary-container/40 transition-colors" data-path="voice-ai-assistant" href="../089a8a97d2c246e8a3d81469dd2beca8/index.html">
              <MaterialIcon className="material-symbols-outlined text-[22px]">
                {"mic"}
              </MaterialIcon>
            </a>
            <AccountMenu roleHint="customer" />
          </div>
        </div>
      </header>
      <main className="flex-1 flex flex-col relative w-full pt-16 pb-28 bg-surface">
        <div className="flex flex-col w-full">
          {"\n"}
          <div className="px-margin-mobile pt-space-md pb-space-lg flex flex-col gap-space-md">
            {"\n"}
            <div className="flex items-center justify-between">
              {"\n"}
              <div className="flex items-center gap-space-xs">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-primary text-[22px]">
                  {"hub"}
                </MaterialIcon>
                {"\n"}
                <span className="font-label-lg text-label-lg text-on-surface">
                  {"AI Artisan Matchmaker"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-tertiary-container/20 text-tertiary font-label-sm text-label-sm">
                {"\n"}
                <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse" />
                {"\n        Live Sourcing\n      "}
              </span>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="bg-surface-container rounded-xl p-space-md shadow-sm">
              {"\n"}
              <div className="flex items-center justify-between mb-space-xs">
                {"\n"}
                <div className="flex items-center gap-1.5 text-secondary font-label-sm text-label-sm uppercase tracking-wider">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[16px]">
                    {"tune"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="">
                    {"Active RFQ Criteria"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <button className="text-primary font-label-sm text-label-sm flex items-center gap-0.5 hover:opacity-80 transition-opacity" type="button">
                  {"\n"}
                  <span className="">
                    {"Edit"}
                  </span>
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[14px]">
                    {"edit"}
                  </MaterialIcon>
                  {"\n"}
                </button>
                {"\n"}
              </div>
              {"\n"}
              <p className="font-body-md text-body-md text-on-surface leading-snug font-medium">
                {"\n        Requirement: "}
                <span className="font-bold text-on-surface">
                  {"200 Handcrafted Clay Lamps"}
                </span>
                {"\n"}
              </p>
              {"\n"}
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {"\n"}
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface text-on-surface-variant font-label-sm text-label-sm">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[14px] text-primary">
                    {"payments"}
                  </MaterialIcon>
                  {"\n          ₹200–₹300/unit\n        "}
                </span>
                {"\n"}
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface text-on-surface-variant font-label-sm text-label-sm">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[14px] text-tertiary">
                    {"calendar_today"}
                  </MaterialIcon>
                  {"\n          30 Days Delivery\n        "}
                </span>
                {"\n"}
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface text-on-surface-variant font-label-sm text-label-sm">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[14px] text-secondary">
                    {"location_on"}
                  </MaterialIcon>
                  {"\n          Bengaluru Metro\n        "}
                </span>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="relative overflow-hidden bg-primary-container text-on-primary-container rounded-xl p-card-padding shadow-md">
              {"\n"}
              <div className="flex items-start gap-space-sm relative z-10">
                {"\n"}
                <div className="w-10 h-10 rounded-full bg-on-primary-container/15 flex items-center justify-center shrink-0">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[24px] text-on-primary-container">
                    {"psychology"}
                  </MaterialIcon>
                  {"\n"}
                </div>
                {"\n"}
                <div className="flex flex-col min-w-0">
                  {"\n"}
                  <div className="flex items-center gap-1.5">
                    {"\n"}
                    <span className="font-headline-sm text-headline-sm text-on-primary-container leading-tight">
                      {"AI Found 5 Verified Artisan Clusters"}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                  <p className="font-body-sm text-body-sm text-on-primary-container/90 mt-1 leading-relaxed">
                    {"\n            Matched based on clay craftsmanship, monthly capacity, geographic proximity, and verified fair-trade track record.\n          "}
                  </p>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              <div className="mt-3 pt-3 flex items-center justify-between border-t-0 bg-black/10 -mx-card-padding -mb-card-padding px-card-padding py-2">
                {"\n"}
                <div className="flex items-center gap-2">
                  {"\n"}
                  <span className="font-label-sm text-label-sm text-on-primary-container">
                    {"Confidence: High (96.4%)"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <span className="font-label-sm text-label-sm text-on-primary-container/80 flex items-center gap-1">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[15px]">
                    {"verified"}
                  </MaterialIcon>
                  {"\n          Pre-audited\n        "}
                </span>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="flex items-center justify-between pt-1">
              {"\n"}
              <div className="flex items-center gap-1.5">
                {"\n"}
                <span className="font-label-lg text-label-lg text-on-surface">
                  {"Top Compatibility Recommendations"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <span className="font-label-sm text-label-sm text-secondary">
                {"Ranked by Fit"}
              </span>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="bg-surface-container-low rounded-xl shadow-md overflow-hidden flex flex-col transition-all">
              {"\n"}
              {"\n"}
              <div className="bg-secondary-container/60 px-card-padding py-2 flex items-center justify-between">
                {"\n"}
                <div className="flex items-center gap-1.5">
                  {"\n"}
                  <span className="w-5 h-5 rounded-full bg-primary text-on-primary flex items-center justify-center font-label-sm text-label-sm font-bold">
                    {"1"}
                  </span>
                  {"\n"}
                  <span className="font-label-sm text-label-sm text-on-secondary-container uppercase tracking-wider font-bold">
                    {"Best Sourcing Match"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-tertiary text-on-tertiary font-label-sm text-label-sm font-bold shadow-sm">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[14px]">
                    {"auto_awesome"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="">
                    {"94% AI Match"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              {"\n"}
              <div className="p-card-padding flex flex-col gap-space-md">
                {"\n"}
                <div className="flex items-start gap-space-md">
                  {"\n"}
                  <div className="relative shrink-0">
                    {"\n"}
                    <ImageWithFallback alt="Lakshmi M., Master Potter seated smiling in her heritage pottery studio shaping terracotta vessel" className="w-20 h-20 rounded-xl object-cover shadow-sm" src="https://lh3.googleusercontent.com/aida/ALJJyrACPthbYYIl0ajnd0YdPpKvNw9OpdNf-LZ4gZP2If0ZhOG9s03d1n6y2Gr94VZ6XutOyZRm1Mk_4A0tizXtg77iPyFHNCvW7J4bfk3CGyw5vaS-CUx1mVDTUsduI4pcPXfJh4SyDTWGmFqRUmB11xfd0i4RlVdXUGbeZN8HChYfm8G2VZGCt0MFYrl3Bhwu4BS6qF1UrhW5evzHbMXtNboKGlOLQbqoPLR4LtvUGqXOM_iXB-E" />
                    {"\n"}
                    <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-tertiary text-on-tertiary flex items-center justify-center shadow-sm">
                      {"\n"}
                      <MaterialIcon className="material-symbols-outlined text-[15px]" style={{"fontVariationSettings": "'FILL' 1"}}>
                        {"verified"}
                      </MaterialIcon>
                      {"\n"}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                  <div className="flex flex-col min-w-0 flex-1">
                    {"\n"}
                    <div className="flex items-baseline justify-between gap-1">
                      {"\n"}
                      <h3 className="font-headline-md text-headline-md text-on-surface truncate">
                        {"Lakshmi M."}
                      </h3>
                      {"\n"}
                      <span className="font-label-sm text-label-sm text-tertiary shrink-0 font-bold">
                        {"★ 4.9 (48 orders)"}
                      </span>
                      {"\n"}
                    </div>
                    {"\n"}
                    <p className="font-body-sm text-body-sm text-primary font-semibold mt-0.5 truncate">
                      {"Master Potter & Heritage Clay Artist"}
                    </p>
                    {"\n"}
                    <div className="flex items-center gap-1 text-secondary mt-1 min-w-0">
                      {"\n"}
                      <MaterialIcon className="material-symbols-outlined text-[16px] shrink-0 text-outline">
                        {"distance"}
                      </MaterialIcon>
                      {"\n"}
                      <span className="font-body-sm text-body-sm truncate text-on-surface-variant">
                        {"Ramanagara Craft Cluster, Karnataka (54 km)"}
                      </span>
                      {"\n"}
                    </div>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
                {"\n"}
                <div className="grid grid-cols-2 gap-2 bg-surface-container rounded-lg p-3">
                  {"\n"}
                  <div className="flex flex-col">
                    {"\n"}
                    <span className="font-label-sm text-label-sm text-secondary flex items-center gap-1">
                      {"\n"}
                      <MaterialIcon className="material-symbols-outlined text-[15px] text-tertiary">
                        {"inventory_2"}
                      </MaterialIcon>
                      {"\n              Monthly Capacity\n            "}
                    </span>
                    {"\n"}
                    <span className="font-body-sm text-body-sm font-bold text-on-surface mt-0.5">
                      {"100–150 pcs/mo"}
                    </span>
                    {"\n"}
                    <span className="font-label-sm text-label-sm text-tertiary">
                      {"Sufficient for split batch"}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                  <div className="flex flex-col">
                    {"\n"}
                    <span className="font-label-sm text-label-sm text-secondary flex items-center gap-1">
                      {"\n"}
                      <MaterialIcon className="material-symbols-outlined text-[15px] text-tertiary">
                        {"task_alt"}
                      </MaterialIcon>
                      {"\n              Historical On-Time\n            "}
                    </span>
                    {"\n"}
                    <span className="font-body-sm text-body-sm font-bold text-on-surface mt-0.5">
                      {"99% Fulfillment"}
                    </span>
                    {"\n"}
                    <span className="font-label-sm text-label-sm text-tertiary">
                      {"High reliability rating"}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                  <div className="flex flex-col pt-2">
                    {"\n"}
                    <span className="font-label-sm text-label-sm text-secondary flex items-center gap-1">
                      {"\n"}
                      <MaterialIcon className="material-symbols-outlined text-[15px] text-primary">
                        {"schedule"}
                      </MaterialIcon>
                      {"\n              Est. Lead Time\n            "}
                    </span>
                    {"\n"}
                    <span className="font-body-sm text-body-sm font-bold text-on-surface mt-0.5">
                      {"22 Days"}
                    </span>
                    {"\n"}
                    <span className="font-label-sm text-label-sm text-tertiary">
                      {"8 days before deadline"}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                  <div className="flex flex-col pt-2">
                    {"\n"}
                    <span className="font-label-sm text-label-sm text-secondary flex items-center gap-1">
                      {"\n"}
                      <MaterialIcon className="material-symbols-outlined text-[15px] text-primary">
                        {"sell"}
                      </MaterialIcon>
                      {"\n              Unit Price Est.\n            "}
                    </span>
                    {"\n"}
                    <span className="font-body-sm text-body-sm font-bold text-on-surface mt-0.5">
                      {"₹240 / unit"}
                    </span>
                    {"\n"}
                    <span className="font-label-sm text-label-sm text-tertiary">
                      {"Target: ₹200–₹300"}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
                {"\n"}
                <div className="bg-surface rounded-lg p-3 flex items-start gap-2.5">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-primary text-[20px] shrink-0 mt-0.5">
                    {"yard"}
                  </MaterialIcon>
                  {"\n"}
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                    {"\n            Uses local alluvial tank-bed clay with organic terracotta burnish. Free of chemical glazes, naturally thermal-cured in wood-fired community kilns.\n          "}
                  </p>
                  {"\n"}
                </div>
                {"\n"}
                {"\n"}
                <div className="flex flex-col gap-2 pt-1">
                  {"\n"}
                  <button className="w-full h-[52px] rounded-xl bg-primary text-on-primary font-label-lg text-label-lg flex items-center justify-center gap-2 shadow-sm hover:opacity-95 active:scale-[0.98] transition-all" type="button">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[20px]">
                      {"request_quote"}
                    </MaterialIcon>
                    {"\n"}
                    <span className="">
                      {"Request Bulk Quote & Samples"}
                    </span>
                    {"\n"}
                  </button>
                  {"\n"}
                  <button className="w-full h-[48px] rounded-xl bg-surface text-on-surface font-label-lg text-label-lg flex items-center justify-center gap-2 hover:bg-surface-container transition-colors" type="button">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[20px] text-secondary">
                      {"auto_stories"}
                    </MaterialIcon>
                    {"\n"}
                    <span className="">
                      {"View Craft Story & Studio"}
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
            <div className="bg-surface-container-low rounded-xl shadow-sm overflow-hidden flex flex-col transition-all">
              {"\n"}
              <div className="bg-surface-container px-card-padding py-2 flex items-center justify-between">
                {"\n"}
                <div className="flex items-center gap-1.5">
                  {"\n"}
                  <span className="w-5 h-5 rounded-full bg-secondary text-surface flex items-center justify-center font-label-sm text-label-sm font-bold">
                    {"2"}
                  </span>
                  {"\n"}
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-bold">
                    {"High Capacity Alternative"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-tertiary-container/30 text-tertiary font-label-sm text-label-sm font-bold">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[13px]">
                    {"auto_awesome"}
                  </MaterialIcon>
                  {"\n"}
                  <span className="">
                    {"88% AI Match"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              <div className="p-card-padding flex flex-col gap-3">
                {"\n"}
                <div className="flex items-start gap-3">
                  {"\n"}
                  <ImageWithFallback className="w-16 h-16 rounded-xl object-cover shadow-sm shrink-0" data-alt="Elderly Indian rural artisan potter with grey mustache wearing a traditional khadi kurta shaping earthen pots next to an outdoor wood-fired kiln in rustic Tumkur Karnataka with terracotta inventory around" src="https://lh3.googleusercontent.com/aida/ALJJyrCwSFlzw5KvmBzDyz6O_IdTc1byWevbMILaIu9bF-QUoBqlAPLz_9l-NjwBl6uJBlsg_pOTQwQva_UfnbzsMughYReeLZvnvX_npR059Qvp6bxuITx2wds4keVG-xE2YXLaRyib0SPjtL_KOyAcUadyoAkF3bAMShHmH9g8Zy8Iik9lMSNxRpC3BBkaRvxjQYPuNm3wx8b28PXEpd9A3mbisk-SfX7KbdyyXAzEaVpT5i5HvnA" />
                  {"\n"}
                  <div className="flex flex-col min-w-0 flex-1">
                    {"\n"}
                    <div className="flex items-baseline justify-between gap-1">
                      {"\n"}
                      <h4 className="font-headline-sm text-headline-sm text-on-surface truncate">
                        {"Ravi Shankar & Collective"}
                      </h4>
                      {"\n"}
                      <span className="font-label-sm text-label-sm text-tertiary font-semibold shrink-0">
                        {"★ 4.7"}
                      </span>
                      {"\n"}
                    </div>
                    {"\n"}
                    <p className="font-body-sm text-body-sm text-primary font-medium mt-0.5 truncate">
                      {"Terracotta & Kiln Specialists"}
                    </p>
                    {"\n"}
                    <div className="flex items-center gap-1 text-secondary mt-0.5">
                      {"\n"}
                      <MaterialIcon className="material-symbols-outlined text-[15px] text-outline">
                        {"location_on"}
                      </MaterialIcon>
                      {"\n"}
                      <span className="font-body-sm text-body-sm text-on-surface-variant truncate">
                        {"Tumkur, Karnataka (72 km)"}
                      </span>
                      {"\n"}
                    </div>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
                {"\n"}
                <div className="flex items-center justify-between bg-surface-container/70 rounded-lg px-3 py-2 text-on-surface-variant font-label-sm text-label-sm">
                  {"\n"}
                  <span className="flex items-center gap-1">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[16px] text-secondary">
                      {"inventory"}
                    </MaterialIcon>
                    {"\n            250 units/mo\n          "}
                  </span>
                  {"\n"}
                  <span className="w-1 h-1 rounded-full bg-outline" />
                  {"\n"}
                  <span className="flex items-center gap-1">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[16px] text-secondary">
                      {"timelapse"}
                    </MaterialIcon>
                    {"\n            25 Days Turnaround\n          "}
                  </span>
                  {"\n"}
                  <span className="w-1 h-1 rounded-full bg-outline" />
                  {"\n"}
                  <span className="flex items-center gap-1 font-bold text-on-surface">
                    {"\n            ₹220/unit\n          "}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                <div className="flex items-center gap-2 pt-1">
                  {"\n"}
                  <button className="flex-1 h-[44px] rounded-xl bg-surface text-on-surface font-label-md text-label-md flex items-center justify-center gap-1.5 hover:bg-surface-container transition-colors" type="button">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[18px]">
                      {"person"}
                    </MaterialIcon>
                    {"\n"}
                    <span className="">
                      {"View Profile"}
                    </span>
                    {"\n"}
                  </button>
                  {"\n"}
                  <button className="h-[44px] px-4 rounded-xl bg-primary-container text-on-primary-container font-label-md text-label-md flex items-center justify-center gap-1 hover:opacity-95 transition-opacity" type="button">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[18px]">
                      {"chat"}
                    </MaterialIcon>
                    {"\n"}
                    <span className="">
                      {"Inquire"}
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
            <div className="bg-surface-container-low rounded-xl p-card-padding shadow-sm flex items-center justify-between gap-space-sm">
              {"\n"}
              <div className="flex items-center gap-3 min-w-0">
                {"\n"}
                <ImageWithFallback className="w-12 h-12 rounded-xl object-cover shrink-0" data-alt="Close up of Indian women potters hands spinning wet red terracotta clay on a manual wooden potter wheel in a sunlit village workshop courtyard in Channapatna Karnataka" src="https://lh3.googleusercontent.com/aida/ALJJyrDNFzyzX3XrHnu5ql14k9hFAEw0K9WEzFlzgUVyep3RxLgy43RwiYw1OGuXPfnVHUFNhH7cJSB83F06B9KNkkoP1BWFfySF7244EZePm8OKq2YEAYddbkBcgslmnhhJQR07esZO1h-kOKum89ZvkHfHV29mQCk2eMTLbSOb8e5CrEdHkPhZnbL1NGBvmpMYH5KKS4196I-XOp8SZBL_nsyBtbwthCQeP5MAJoIV791aL4ZdYQ" />
                {"\n"}
                <div className="flex flex-col min-w-0">
                  {"\n"}
                  <div className="flex items-center gap-1.5">
                    {"\n"}
                    <span className="font-label-lg text-label-lg text-on-surface truncate">
                      {"Devanahalli Earth Guild"}
                    </span>
                    {"\n"}
                    <span className="px-2 py-0.2 rounded-full bg-tertiary/10 text-tertiary font-label-sm text-label-sm">
                      {"82%"}
                    </span>
                    {"\n"}
                  </div>
                  {"\n"}
                  <span className="font-body-sm text-body-sm text-on-surface-variant truncate">
                    {"Speciality: Diya lamps & unglazed ware • 300+ units"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              <button className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface shrink-0 hover:bg-surface-container-high transition-colors" type="button">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[20px]">
                  {"chevron_right"}
                </MaterialIcon>
                {"\n"}
              </button>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="bg-surface-container rounded-xl p-card-padding flex items-start gap-3 shadow-sm">
              {"\n"}
              <div className="w-8 h-8 rounded-full bg-tertiary-container/30 text-tertiary flex items-center justify-center shrink-0 mt-0.5">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[18px]">
                  {"verified_user"}
                </MaterialIcon>
                {"\n"}
              </div>
              {"\n"}
              <div className="flex flex-col">
                {"\n"}
                <h5 className="font-label-md text-label-md text-on-surface font-bold">
                  {"CraftBridge AI Fair-Trade Escrow Protection"}
                </h5>
                {"\n"}
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5 leading-snug">
                  {"All B2B milestone payments held safely in CraftBridge AI Fair-Trade Escrow until physical delivery and batch quality verification. Direct bank transfers ensure zero predatory middlemen."}
                </p>
                {"\n"}
              </div>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
          <div className="hidden fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-end justify-center p-0" id="quoteModal">
            {"\n"}
            <div className="w-full max-w-lg bg-surface-bright rounded-t-3xl p-card-padding flex flex-col gap-space-md shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-200">
              {"\n"}
              <div className="w-12 h-1.5 bg-surface-container-highest rounded-full mx-auto" />
              {"\n"}
              <div className="flex items-center justify-between">
                {"\n"}
                <div>
                  {"\n"}
                  <span className="font-label-sm text-label-sm text-primary uppercase font-bold">
                    {"Direct RFQ Initiation"}
                  </span>
                  {"\n"}
                  <h3 className="font-headline-md text-headline-md text-on-surface font-bold" id="modalArtisanName">
                    {"Artisan Quote"}
                  </h3>
                  {"\n"}
                </div>
                {"\n"}
                <button className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-variant transition-colors" type="button">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[20px]">
                    {"close"}
                  </MaterialIcon>
                  {"\n"}
                </button>
                {"\n"}
              </div>
              {"\n"}
              <div className="bg-surface-container-low rounded-xl p-3 flex flex-col gap-1.5">
                {"\n"}
                <span className="font-label-sm text-label-sm text-secondary">
                  {"Pre-filled with your requirements:"}
                </span>
                {"\n"}
                <span className="font-body-sm text-body-sm text-on-surface font-semibold">
                  {"200 Handcrafted Clay Lamps • ₹200-₹300/unit • 30 Days Target"}
                </span>
                {"\n"}
              </div>
              {"\n"}
              <div className="flex flex-col gap-1">
                {"\n"}
                <label className="font-label-sm text-label-sm text-on-surface-variant">
                  {"Include sample batch request:"}
                </label>
                {"\n"}
                <div className="flex items-center gap-2 bg-surface-container px-3 py-2 rounded-xl">
                  {"\n"}
                  <input defaultChecked={true} className="w-5 h-5 rounded text-primary accent-primary" id="sampleBox" type="checkbox" />
                  {"\n"}
                  <label className="font-body-sm text-body-sm text-on-surface" htmlFor="sampleBox">
                    {"Send 2 pre-production approval samples first (3-day dispatch)"}
                  </label>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              <button className="w-full h-[52px] rounded-xl bg-primary text-on-primary font-label-lg text-label-lg flex items-center justify-center gap-2 shadow-sm" type="button">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[20px]">
                  {"send"}
                </MaterialIcon>
                {"\n"}
                <span className="">
                  {"Transmit B2B Sourcing Brief"}
                </span>
                {"\n"}
              </button>
              {"\n"}
            </div>
            {"\n"}
          </div>
          {"\n"}
          {"\n"}
        </div>
      </main>
      <BottomNavigation variant="buyer" />
      {"\n\n"}
    </StitchScreen>
  );
}


