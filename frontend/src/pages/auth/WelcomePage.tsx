import { StitchScreen } from "../../layouts/StitchScreen";
import { MaterialIcon } from "../../components/MaterialIcon";
import { ImageWithFallback } from "../../components/ImageWithFallback";
import { useNavigate } from "react-router";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth, getApiErrorMessage } from "../../context/AuthContext";
import { apiClient } from "../../services/apiClient";
import { getReviewerDemoAvailability } from "../../services/reviewerDemoService";
import type { ReviewerDemoAvailability, ReviewerDemoRole } from "../../types/models";
import craftbridgeLogo from "../../assets/craftbridge-logo.jpeg";

const reviewerDemoOptions = [
  {
    demo_role: "buyer",
    email: "reviewer.buyer@craftbridge.demo",
    name: "Buyer demo",
    description: "Browse products, use the cart, book offers, and try Test Mode checkout.",
    icon: "storefront",
    button: "Continue as Buyer",
  },
  {
    demo_role: "auction_buyer",
    email: "reviewer.auction@craftbridge.demo",
    name: "Auction buyer demo",
    description: "Explore auctions, place bids, and review winner payment flows.",
    icon: "gavel",
    button: "Continue as Auction Buyer",
  },
] as const;

export default function WelcomePage() {
  const navigate = useNavigate();
  const { login, loginReviewerDemo } = useAuth();
  const [loginError, setLoginError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registerRole, setRegisterRole] = useState<"artisan" | "customer" | null>(null);
  const [reviewerDemo, setReviewerDemo] = useState<ReviewerDemoAvailability | null>(null);
  const [reviewerDemoLoading, setReviewerDemoLoading] = useState(true);
  const [reviewerDemoBusy, setReviewerDemoBusy] = useState(false);
  const [reviewerDemoError, setReviewerDemoError] = useState("");

  useEffect(() => {
    let active = true;
    void getReviewerDemoAvailability()
      .then((availability) => { if (active) setReviewerDemo(availability); })
      .catch((error: unknown) => { if (active) setReviewerDemoError(getApiErrorMessage(error)); })
      .finally(() => { if (active) setReviewerDemoLoading(false); });
    return () => { active = false; };
  }, []);

  const handleReviewerDemoLogin = async (demoRole: ReviewerDemoRole) => {
    setReviewerDemoBusy(true);
    setReviewerDemoError("");
    try {
      await loginReviewerDemo(demoRole);
      navigate("/marketplace");
    } catch (error) {
      setReviewerDemoError(getApiErrorMessage(error));
    } finally {
      setReviewerDemoBusy(false);
    }
  };

  const refreshReviewerDemoAvailability = () => {
    setReviewerDemoLoading(true);
    setReviewerDemoError("");
    void getReviewerDemoAvailability()
      .then(setReviewerDemo)
      .catch((error: unknown) => setReviewerDemoError(getApiErrorMessage(error)))
      .finally(() => setReviewerDemoLoading(false));
  };

  const handleLogin = async (event: FormEvent<HTMLFormElement>, role: "artisan" | "customer") => {
    event.preventDefault();
    setLoginError("");
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const fields = new FormData(form);
    const email = String(fields.get("email") || "").trim().toLowerCase();
    const password = String(fields.get("password") || "");
    setIsSubmitting(true);
    try {
      if (registerRole === role) {
        await apiClient.post("/accounts/register/", {
          email,
          password,
          first_name: String(fields.get("first_name") || "").trim(),
          last_name: String(fields.get("last_name") || "").trim(),
          role,
        });
      }
      await login(email, password, role);
      setRegisterRole(null);
      document.getElementById(role === "artisan" ? "artisan-modal" : "buyer-modal")?.classList.add("hidden");
      navigate(role === "artisan" ? "/artisan/home" : "/marketplace");
    } catch (error) {
      setLoginError(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateAccount = (role: "artisan" | "customer") => {
    setLoginError("");
    setRegisterRole((current) => current === role ? null : role);
  };

  return (
    <StitchScreen id="welcome" bodyClassName="bg-surface text-on-surface min-h-[884px] flex flex-col pt-safe pb-safe antialiased">
      <main className="flex-1 flex flex-col relative w-full bg-surface">
        <div className="flex flex-col w-full px-margin-mobile pb-space-2xl space-y-space-lg">
          {"\n"}
          {"\n"}
          <section className="flex flex-col items-center text-center pt-space-md space-y-space-xs">
            <div className="w-full flex justify-between items-center px-1 mb-2">
              <div className="inline-flex items-center space-x-space-xs px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-label-sm font-label-sm shadow-sm">
                <MaterialIcon className="material-symbols-outlined text-primary text-[15px]" style={{"fontVariationSettings": "'FILL' 1"}}>
                  {"auto_awesome"}
                </MaterialIcon>
                <span className="">
                  {"Empowering 50,000+ Rural Makers"}
                </span>
              </div>
              <button id="sound-toggle-btn" className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-surface-container-highest text-on-surface text-label-sm font-label-sm shadow-sm active:scale-95 transition-all" title="Toggle Sound" type="button">
                <MaterialIcon id="sound-toggle-icon" className="material-symbols-outlined text-[16px] text-primary">
                  {"volume_up"}
                </MaterialIcon>
                <span id="sound-toggle-label" className="">
                  {"Sound ON"}
                </span>
              </button>
            </div>
            <div className="space-y-1 flex flex-col items-center">
              <div className="flex items-center justify-center space-x-2">
                <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center bg-primary-fixed">
                  <ImageWithFallback src={craftbridgeLogo} alt="CraftBridge AI Logo" className="w-full h-full object-cover" />
                </div>
                <span id="app-title" className="font-headline-xl-mobile text-headline-xl-mobile text-primary tracking-tight font-bold">
                  {"CraftBridge AI"}
                </span>
              </div>
              <p id="app-tagline" className="font-label-md text-label-md text-secondary tracking-wide uppercase font-semibold">
                {"From Craft to Market — Powered by AI"}
              </p>
            </div>
            <p id="app-description" className="font-body-sm text-body-sm text-on-surface-variant max-w-xs pt-1">
              {"Bridging rural master artisans directly to ethical conscious collectors through assistive voice intelligence."}
            </p>
          </section>
          {"\n"}
          {"\n"}
          <section className="bg-surface-container-low rounded-xl p-space-md shadow-sm space-y-space-sm">
            {"\n"}
            <div className="flex items-center justify-between">
              {"\n"}
              <div className="flex items-center space-x-space-xs text-on-surface">
                {"\n"}
                <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed">
                  {"\n"}
                  <MaterialIcon className="material-symbols-outlined text-[18px]">
                    {"translate"}
                  </MaterialIcon>
                  {"\n"}
                </div>
                {"\n"}
                <div>
                  {"\n"}
                  <h2 className="font-label-md text-label-md text-on-surface">
                    {"Speak in your preferred language"}
                  </h2>
                  {"\n"}
                  <p className="font-label-sm text-label-sm text-outline">
                    {"Tap once to switch interface & voice assistant"}
                  </p>
                  {"\n"}
                </div>
                {"\n"}
              </div>
              {"\n"}
              <button aria-label="Listen in selected language" className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-primary active:scale-95 transition-transform shadow-sm" id="audio-preview-btn" type="button">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[20px]" style={{"fontVariationSettings": "'FILL' 1"}}>
                  {"volume_up"}
                </MaterialIcon>
                {"\n"}
              </button>
              {"\n"}
            </div>
            {"\n"}
            {"\n"}
            <div className="flex items-center gap-2 overflow-x-auto py-1 no-scrollbar" id="lang-pill-container">
              {"\n"}
              <button className="lang-pill px-3.5 py-2 rounded-full font-label-md text-label-md flex items-center space-x-1.5 whitespace-nowrap bg-primary text-on-primary shadow-sm active:scale-95 transition-all" data-lang="kn" type="button">
                {"\n"}
                <MaterialIcon className="material-symbols-outlined text-[16px]">
                  {"record_voice_over"}
                </MaterialIcon>
                {"\n"}
                <span className="">
                  {"ಕನ್ನಡ"}
                </span>
                {"\n"}
              </button>
              {"\n"}
              <button className="lang-pill px-3.5 py-2 rounded-full font-label-md text-label-md flex items-center space-x-1.5 whitespace-nowrap bg-surface-container text-on-surface hover:bg-surface-container-high active:scale-95 transition-all" data-lang="hi" type="button">
                {"\n"}
                <span className="">
                  {"हिन्दी"}
                </span>
                {"\n"}
              </button>
              {"\n"}
              <button className="lang-pill px-3.5 py-2 rounded-full font-label-md text-label-md flex items-center space-x-1.5 whitespace-nowrap bg-surface-container text-on-surface hover:bg-surface-container-high active:scale-95 transition-all" data-lang="en" type="button">
                {"\n"}
                <span className="">
                  {"English"}
                </span>
                {"\n"}
              </button>
              {"\n"}
              <button className="lang-pill px-3.5 py-2 rounded-full font-label-md text-label-md flex items-center space-x-1.5 whitespace-nowrap bg-surface-container text-on-surface hover:bg-surface-container-high active:scale-95 transition-all" data-lang="ta" type="button">
                {"\n"}
                <span className="">
                  {"தமிழ்"}
                </span>
                {"\n"}
              </button>
              {"\n"}
              <button className="lang-pill px-3.5 py-2 rounded-full font-label-md text-label-md flex items-center space-x-1.5 whitespace-nowrap bg-surface-container text-on-surface hover:bg-surface-container-high active:scale-95 transition-all" data-lang="te" type="button">
                {"\n"}
                <span className="">
                  {"తెలుగు"}
                </span>
                {"\n"}
              </button>
              {"\n"}
            </div>
            {"\n"}
          </section>
          {"\n"}
          {"\n"}
          <div className="desktop-role-grid flex flex-col space-y-space-md">
            {"\n"}
            {"\n"}
            <article className="group relative overflow-hidden rounded-xl bg-surface-container-low p-card-padding shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg active:shadow-sm">
              {"\n"}
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary-fixed/30 rounded-bl-full pointer-events-none" />
              {"\n"}
              <div className="relative z-10 flex flex-col space-y-space-md">
                {"\n"}
                {"\n"}
                <div className="flex items-start justify-between">
                  {"\n"}
                  <div className="w-14 h-14 rounded-xl bg-primary flex items-center justify-center text-on-primary shadow-md">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[32px]">
                      {"nest_eco_leaf"}
                    </MaterialIcon>
                    {"\n"}
                  </div>
                  {"\n"}
                  <span className="px-3 py-1 rounded-full bg-primary-fixed-dim text-on-primary-fixed font-label-sm text-label-sm font-bold flex items-center space-x-1">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[13px]" style={{"fontVariationSettings": "'FILL' 1"}}>
                      {"palette"}
                    </MaterialIcon>
                    {"\n"}
                    <span className="">
                      {"Artisan & Creator"}
                    </span>
                    {"\n"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                {"\n"}
                <div className="space-y-1">
                  {"\n"}
                  <h3 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface tracking-tight">
                    {"I'm an Artisan"}
                  </h3>
                  {"\n"}
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                    {"\n            I create handmade products and want to reach more customers without digital barriers or complex paperwork.\n          "}
                  </p>
                  {"\n"}
                </div>
                {"\n"}
                {"\n"}
                <div role="img" aria-label="Artisan craft illustration" className="relative flex h-32 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-primary-fixed to-secondary-container sm:h-36">
                  <div aria-hidden="true" className="absolute -right-8 -top-12 h-36 w-36 rounded-full bg-white/35" />
                  <div aria-hidden="true" className="absolute -bottom-20 -left-5 h-36 w-36 rounded-full border-[14px] border-white/30" />
                  <MaterialIcon className="relative mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-[34px] text-on-primary shadow-md">palette</MaterialIcon>
                  <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1.5 rounded-full bg-surface/85 px-2.5 py-1 text-xs font-semibold text-on-surface shadow-sm">
                    <MaterialIcon className="text-[15px] text-primary">verified</MaterialIcon>
                    100% Direct Fair Value Realization
                  </span>
                </div>
                {"\n"}
                {"\n"}
                <div className="space-y-2 bg-surface-container rounded-lg p-3">
                  {"\n"}
                  <div className="flex items-start space-x-2">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-primary text-[18px] mt-0.5">
                      {"mic"}
                    </MaterialIcon>
                    {"\n"}
                    <div className="font-body-sm text-body-sm text-on-surface">
                      {"\n"}
                      <span className="font-bold text-on-surface">
                        {"Voice-to-catalog"}
                      </span>
                      {" in regional native dialect\n            "}
                    </div>
                    {"\n"}
                  </div>
                  {"\n"}
                  <div className="flex items-start space-x-2">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-tertiary text-[18px] mt-0.5">
                      {"payments"}
                    </MaterialIcon>
                    {"\n"}
                    <div className="font-body-sm text-body-sm text-on-surface">
                      {"\n"}
                      <span className="font-bold text-on-surface">
                        {"0% listing fee"}
                      </span>
                      {" — honest, transparent payouts\n            "}
                    </div>
                    {"\n"}
                  </div>
                  {"\n"}
                  <div className="flex items-start space-x-2">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-secondary text-[18px] mt-0.5">
                      {"language"}
                    </MaterialIcon>
                    {"\n"}
                    <div className="font-body-sm text-body-sm text-on-surface">
                      {"\n"}
                      <span className="font-bold text-on-surface">
                        {"Automatic multi-market"}
                      </span>
                      {" translation & global syndication\n            "}
                    </div>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
                {"\n"}
                <button id="open-artisan-login" className="w-full h-[52px] bg-primary text-on-primary rounded-xl font-label-lg text-label-lg flex items-center justify-center space-x-2 shadow-md hover:bg-primary-container active:scale-[0.98] transition-all cursor-pointer" type="button">
                  <span id="artisan-cta-text" className="">
                    {"Continue as Artisan"}
                  </span>
                  <MaterialIcon className="material-symbols-outlined text-[20px]">
                    {"arrow_forward"}
                  </MaterialIcon>
                </button>
                {"\n"}
              </div>
              {"\n"}
            </article>
            {"\n"}
            {"\n"}
            <article className="group relative overflow-hidden rounded-xl bg-surface-container-low p-card-padding shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg active:shadow-sm">
              {"\n"}
              <div className="absolute top-0 right-0 w-32 h-32 bg-tertiary-fixed/30 rounded-bl-full pointer-events-none" />
              {"\n"}
              <div className="relative z-10 flex flex-col space-y-space-md">
                {"\n"}
                {"\n"}
                <div className="flex items-start justify-between">
                  {"\n"}
                  <div className="w-14 h-14 rounded-xl bg-tertiary text-on-tertiary flex items-center justify-center shadow-md">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[32px]">
                      {"storefront"}
                    </MaterialIcon>
                    {"\n"}
                  </div>
                  {"\n"}
                  <span className="px-3 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm font-bold flex items-center space-x-1">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-[13px]" style={{"fontVariationSettings": "'FILL' 1"}}>
                      {"eco"}
                    </MaterialIcon>
                    {"\n"}
                    <span className="">
                      {"Conscious Buyer & Bulk Curator"}
                    </span>
                    {"\n"}
                  </span>
                  {"\n"}
                </div>
                {"\n"}
                {"\n"}
                <div className="space-y-1">
                  {"\n"}
                  <h3 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface tracking-tight">
                    {"I'm a Buyer"}
                  </h3>
                  {"\n"}
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                    {"\n            Discover verified authentic Indian crafts and connect directly with master rural artisan clusters.\n          "}
                  </p>
                  {"\n"}
                </div>
                {"\n"}
                {"\n"}
                <div role="img" aria-label="Curated marketplace illustration" className="relative flex h-32 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-tertiary-fixed to-tertiary-container sm:h-36">
                  <div aria-hidden="true" className="absolute -right-8 -top-12 h-36 w-36 rounded-full bg-white/40" />
                  <div aria-hidden="true" className="absolute -bottom-20 -left-5 h-36 w-36 rounded-full border-[14px] border-white/35" />
                  <MaterialIcon className="relative mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-tertiary text-[34px] text-on-tertiary shadow-md">storefront</MaterialIcon>
                  <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1.5 rounded-full bg-surface/85 px-2.5 py-1 text-xs font-semibold text-on-surface shadow-sm">
                    <MaterialIcon className="text-[15px] text-tertiary">history_edu</MaterialIcon>
                    Provenance & GI Heritage Verified
                  </span>
                </div>
                {"\n"}
                {"\n"}
                <div className="space-y-2 bg-surface-container rounded-lg p-3">
                  {"\n"}
                  <div className="flex items-start space-x-2">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-tertiary text-[18px] mt-0.5">
                      {"domain"}
                    </MaterialIcon>
                    {"\n"}
                    <div className="font-body-sm text-body-sm text-on-surface">
                      {"\n"}
                      <span className="font-bold text-on-surface">
                        {"Direct studio sourcing"}
                      </span>
                      {" — bypass intermediate layers\n            "}
                    </div>
                    {"\n"}
                  </div>
                  {"\n"}
                  <div className="flex items-start space-x-2">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-primary text-[18px] mt-0.5">
                      {"loyalty"}
                    </MaterialIcon>
                    {"\n"}
                    <div className="font-body-sm text-body-sm text-on-surface">
                      {"\n"}
                      <span className="font-bold text-on-surface">
                        {"Fair-trade verified stories"}
                      </span>
                      {" with photo provenance\n            "}
                    </div>
                    {"\n"}
                  </div>
                  {"\n"}
                  <div className="flex items-start space-x-2">
                    {"\n"}
                    <MaterialIcon className="material-symbols-outlined text-secondary text-[18px] mt-0.5">
                      {"smart_toy"}
                    </MaterialIcon>
                    {"\n"}
                    <div className="font-body-sm text-body-sm text-on-surface">
                      {"\n"}
                      <span className="font-bold text-on-surface">
                        {"AI B2B bulk matching"}
                      </span>
                      {" with verified capacity tracking\n            "}
                    </div>
                    {"\n"}
                  </div>
                  {"\n"}
                </div>
                {"\n"}
                {"\n"}
                <button id="open-buyer-login" className="w-full h-[52px] bg-surface-container-highest text-on-surface rounded-xl font-label-lg text-label-lg flex items-center justify-center space-x-2 shadow-sm hover:bg-surface-variant active:scale-[0.98] transition-all cursor-pointer" type="button">
                  <span id="buyer-cta-text" className="">
                    {"Continue as Buyer"}
                  </span>
                  <MaterialIcon className="material-symbols-outlined text-[20px]">
                    {"arrow_forward"}
                  </MaterialIcon>
                </button>
                {"\n"}
              </div>
              {"\n"}
            </article>
            {"\n"}
          </div>
          <section aria-labelledby="reviewer-demo-title" className="space-y-4 rounded-2xl border border-primary/15 bg-gradient-to-br from-primary-fixed/45 via-surface-container-low to-tertiary-fixed/35 p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-primary shadow-sm"><MaterialIcon className="text-[15px]">verified_user</MaterialIcon>Quick reviewer access</p>
                <h2 id="reviewer-demo-title" className="mt-2 text-lg font-bold text-on-surface">Try CraftBridge as a buyer</h2>
                <p className="mt-1 max-w-2xl text-sm text-on-surface-variant">Use the dedicated reviewer accounts to explore the buyer marketplace and auction flow. No password is shown or stored in this page.</p>
              </div>
              {reviewerDemoLoading
                ? <span role="status" className="inline-flex items-center gap-2 text-xs text-on-surface-variant"><span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />Checking access</span>
                : reviewerDemo?.enabled
                  ? <span className="rounded-full bg-tertiary-fixed px-2.5 py-1 text-xs font-semibold text-on-tertiary-fixed">Access enabled{reviewerDemo.expires_at ? ` until ${new Date(reviewerDemo.expires_at).toLocaleDateString()}` : ""}</span>
                  : <button type="button" onClick={refreshReviewerDemoAvailability} className="text-xs font-semibold text-primary underline">{reviewerDemoError ? "Retry access check" : "Access not enabled"}</button>}
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {reviewerDemoOptions.map((option) => <article key={option.demo_role} className="flex flex-col rounded-xl border border-outline-variant/50 bg-surface/90 p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-fixed text-primary"><MaterialIcon>{option.icon}</MaterialIcon></span>
                  <div className="min-w-0"><h3 className="font-semibold text-on-surface">{option.name}</h3><p className="mt-1 text-xs leading-relaxed text-on-surface-variant">{option.description}</p></div>
                </div>
                <p className="mt-3 truncate rounded-lg bg-surface-container-low px-3 py-2 text-xs text-on-surface-variant">Demo account: <span className="font-medium text-on-surface">{option.email}</span></p>
                <button type="button" disabled={!reviewerDemo?.enabled || reviewerDemoBusy || reviewerDemoLoading} onClick={() => void handleReviewerDemoLogin(option.demo_role)} className="mt-3 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-on-primary shadow-sm transition hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-50">
                  {reviewerDemoBusy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-on-primary/30 border-t-on-primary" /> : <MaterialIcon>login</MaterialIcon>}{option.button}
                </button>
              </article>)}
            </div>
            {reviewerDemoError && <p role="alert" className="rounded-lg border border-error/20 bg-error-container px-3 py-2 text-sm text-on-error-container">{reviewerDemoError}</p>}
            {!reviewerDemoLoading && !reviewerDemo?.enabled && !reviewerDemoError && <p className="text-xs text-on-surface-variant">Reviewer login is disabled until the backend owner configures its access window and provisions the two demo accounts.</p>}
          </section>
          {"\n"}
          {"\n"}
          <footer className="pt-space-xs text-center px-4">
            {"\n"}
            <div className="inline-flex items-center space-x-1.5 text-outline">
              {"\n"}
              <MaterialIcon className="material-symbols-outlined text-[16px]">
                {"sync_alt"}
              </MaterialIcon>
              {"\n"}
              <p className="font-label-sm text-label-sm text-on-surface-variant text-center">
                {"\n        You can switch roles or change your preferred language anytime in settings.\n      "}
              </p>
              {"\n"}
            </div>
            {"\n"}
          </footer>
          {"\n"}
        </div>
        {"\n"}
        <div id="artisan-modal" className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-sm transition-opacity duration-200 hidden" role="dialog" aria-modal="true">
          <div className="bg-surface rounded-t-3xl sm:rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4 border border-outline-variant/30 transform transition-all">
            <div className="flex items-center justify-between border-b border-surface-container-highest pb-3">
              <div className="flex items-center space-x-2">
                <div className="w-9 h-9 rounded-xl bg-primary text-on-primary flex items-center justify-center shadow-sm">
                  <MaterialIcon className="material-symbols-outlined text-[22px]">
                    {"nest_eco_leaf"}
                  </MaterialIcon>
                </div>
                <div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface leading-snug">
                    {"Welcome, Artisan / ಸ್ವಾಗತ"}
                  </h3>
                  <p className="font-label-sm text-label-sm text-outline">
                    {"Sign in to voice-catalog & fair payouts"}
                  </p>
                </div>
              </div>
              <button id="close-artisan-modal" className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-container-highest" type="button">
                <MaterialIcon className="material-symbols-outlined text-[20px]">
                  {"close"}
                </MaterialIcon>
              </button>
            </div>
            <button id="demo-artisan-btn" data-api-integrated onClick={() => handleCreateAccount("artisan")} className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-primary to-primary-container text-on-primary font-label-lg text-label-lg flex items-center justify-center space-x-2 shadow-md hover:brightness-105 active:scale-[0.98] transition-all" type="button">
              <MaterialIcon className="material-symbols-outlined text-[20px]">
                {"bolt"}
              </MaterialIcon>
              <span className="">
                {"Create an artisan account"}
              </span>
            </button>
            <div className="flex items-center space-x-2 my-2">
              <div className="flex-1 h-[1px] bg-outline-variant/50" />
              <span className="font-label-sm text-label-sm text-outline">
                {"OR SIGN IN"}
              </span>
              <div className="flex-1 h-[1px] bg-outline-variant/50" />
            </div>
            <form id="artisan-form" data-api-submit onSubmit={(event) => void handleLogin(event, "artisan")} className="space-y-3">
              {registerRole === "artisan" && <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1 text-xs font-semibold text-on-surface-variant">First name<input name="first_name" required autoComplete="given-name" className="mt-1 w-full rounded-xl border border-outline-variant bg-surface-container-low px-3.5 py-2.5 text-sm font-normal text-on-surface focus:border-primary focus:outline-none" /></label>
                <label className="space-y-1 text-xs font-semibold text-on-surface-variant">Last name<input name="last_name" required autoComplete="family-name" className="mt-1 w-full rounded-xl border border-outline-variant bg-surface-container-low px-3.5 py-2.5 text-sm font-normal text-on-surface focus:border-primary focus:outline-none" /></label>
              </div>}
              <div className="space-y-1">
                <label className="font-label-sm text-label-sm text-on-surface-variant font-semibold">
                  {"Email address"}
                </label>
                <input name="email" type="email" placeholder="artisan@craftbridge.in" required autoComplete="username" className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant bg-surface-container-low font-body-sm text-body-sm text-on-surface focus:outline-none focus:border-primary" />
              </div>
              <div className="space-y-1">
                <label className="font-label-sm text-label-sm text-on-surface-variant font-semibold">
                  {"Password / PIN"}
                </label>
                <input name="password" type="password" placeholder="••••••••" required autoComplete="current-password" className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant bg-surface-container-low font-body-sm text-body-sm text-on-surface focus:outline-none focus:border-primary" />
              </div>
              <div className="pt-1 flex gap-2">
                <button disabled={isSubmitting} type="submit" className="flex-1 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md shadow-sm active:scale-[0.98] disabled:opacity-60">
                  {isSubmitting ? "Please wait..." : registerRole === "artisan" ? "Create account" : "Login"}
                </button>
                <button onClick={(event) => { event.stopPropagation(); handleCreateAccount("artisan"); }} type="button" className="flex-1 py-2.5 rounded-xl border border-outline bg-surface text-on-surface font-label-md text-label-md hover:bg-surface-container active:scale-[0.98]">
                  {registerRole === "artisan" ? "Back to sign in" : "Create Account"}
                </button>
              </div>
            </form>
            {loginError && <p role="alert" className="rounded-lg bg-error-container px-3 py-2 text-xs text-on-error-container">{loginError}</p>}
            <div id="artisan-login-toast" className="hidden p-2.5 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed text-label-sm flex items-center space-x-2">
              <MaterialIcon className="material-symbols-outlined text-[18px]">
                {"check_circle"}
              </MaterialIcon>
              <span className="">
                {"Logged in as Lakshmi M. (Karnataka)! Redirecting..."}
              </span>
            </div>
          </div>
        </div>
        <div id="buyer-modal" className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-sm transition-opacity duration-200 hidden" role="dialog" aria-modal="true">
          <div className="bg-surface rounded-t-3xl sm:rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4 border border-outline-variant/30 transform transition-all">
            <div className="flex items-center justify-between border-b border-surface-container-highest pb-3">
              <div className="flex items-center space-x-2">
                <div className="w-9 h-9 rounded-xl bg-tertiary text-on-tertiary flex items-center justify-center shadow-sm">
                  <MaterialIcon className="material-symbols-outlined text-[22px]">
                    {"storefront"}
                  </MaterialIcon>
                </div>
                <div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface leading-snug">
                    {"Welcome, Buyer / ಸ್ವಾಗತ"}
                  </h3>
                  <p className="font-label-sm text-label-sm text-outline">
                    {"Direct GI heritage sourcing & B2B orders"}
                  </p>
                </div>
              </div>
              <button id="close-buyer-modal" className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-container-highest" type="button">
                <MaterialIcon className="material-symbols-outlined text-[20px]">
                  {"close"}
                </MaterialIcon>
              </button>
            </div>
            <button id="demo-buyer-btn" data-api-integrated onClick={() => handleCreateAccount("customer")} className="w-full py-3 px-4 rounded-xl bg-tertiary text-on-tertiary font-label-lg text-label-lg flex items-center justify-center space-x-2 shadow-md hover:brightness-105 active:scale-[0.98] transition-all" type="button">
              <MaterialIcon className="material-symbols-outlined text-[20px]">
                {"bolt"}
              </MaterialIcon>
              <span className="">
                {"Create a buyer account"}
              </span>
            </button>
            <div className="flex items-center space-x-2 my-2">
              <div className="flex-1 h-[1px] bg-outline-variant/50" />
              <span className="font-label-sm text-label-sm text-outline">
                {"OR SIGN IN"}
              </span>
              <div className="flex-1 h-[1px] bg-outline-variant/50" />
            </div>
            <form id="buyer-form" data-api-submit onSubmit={(event) => void handleLogin(event, "customer")} className="space-y-3">
              {registerRole === "customer" && <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1 text-xs font-semibold text-on-surface-variant">First name<input name="first_name" required autoComplete="given-name" className="mt-1 w-full rounded-xl border border-outline-variant bg-surface-container-low px-3.5 py-2.5 text-sm font-normal text-on-surface focus:border-tertiary focus:outline-none" /></label>
                <label className="space-y-1 text-xs font-semibold text-on-surface-variant">Last name<input name="last_name" required autoComplete="family-name" className="mt-1 w-full rounded-xl border border-outline-variant bg-surface-container-low px-3.5 py-2.5 text-sm font-normal text-on-surface focus:border-tertiary focus:outline-none" /></label>
              </div>}
              <div className="space-y-1">
                <label className="font-label-sm text-label-sm text-on-surface-variant font-semibold">
                  {"Work email"}
                </label>
                <input name="email" type="email" placeholder="buyer@curatestudio.com" required autoComplete="username" className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant bg-surface-container-low font-body-sm text-body-sm text-on-surface focus:outline-none focus:border-tertiary" />
              </div>
              <div className="space-y-1">
                <label className="font-label-sm text-label-sm text-on-surface-variant font-semibold">
                  {"Password"}
                </label>
                <input name="password" type="password" placeholder="••••••••" required autoComplete="current-password" className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant bg-surface-container-low font-body-sm text-body-sm text-on-surface focus:outline-none focus:border-tertiary" />
              </div>
              <div className="pt-1 flex gap-2">
                <button disabled={isSubmitting} type="submit" className="flex-1 py-2.5 rounded-xl bg-tertiary text-on-tertiary font-label-md text-label-md shadow-sm active:scale-[0.98] disabled:opacity-60">
                  {isSubmitting ? "Please wait..." : registerRole === "customer" ? "Create account" : "Login"}
                </button>
                <button onClick={(event) => { event.stopPropagation(); handleCreateAccount("customer"); }} type="button" className="flex-1 py-2.5 rounded-xl border border-outline bg-surface text-on-surface font-label-md text-label-md hover:bg-surface-container active:scale-[0.98]">
                  {registerRole === "customer" ? "Back to sign in" : "Create Account"}
                </button>
              </div>
            </form>
            {loginError && <p role="alert" className="rounded-lg bg-error-container px-3 py-2 text-xs text-on-error-container">{loginError}</p>}
            <div id="buyer-login-toast" className="hidden p-2.5 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed text-label-sm flex items-center space-x-2">
              <MaterialIcon className="material-symbols-outlined text-[18px]">
                {"check_circle"}
              </MaterialIcon>
              <span className="">
                {"Logged in as Ananya Heritage Boutique! Opening Catalog..."}
              </span>
            </div>
          </div>
        </div>
        <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
          <div id="faq-chat-window" className="hidden mb-3 w-80 sm:w-88 bg-surface rounded-2xl shadow-2xl border border-outline-variant/40 overflow-hidden flex flex-col max-h-[460px] animate-in fade-in slide-in-from-bottom-2">
            <div className="bg-primary text-on-primary p-3.5 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <MaterialIcon className="material-symbols-outlined text-[20px]">
                  {"support_agent"}
                </MaterialIcon>
                <div>
                  <div className="font-label-md font-bold text-[14px]">
                    {"CraftBridge AI Assistant"}
                  </div>
                  <div className="font-label-sm text-[11px] opacity-90">
                    {"Always here to help"}
                  </div>
                </div>
              </div>
              <button id="close-faq-chat" className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 text-on-primary" type="button">
                <MaterialIcon className="material-symbols-outlined text-[18px]">
                  {"close"}
                </MaterialIcon>
              </button>
            </div>
            <div id="faq-chat-messages" className="p-3 overflow-y-auto space-y-2.5 text-body-sm max-h-64 bg-surface-container-lowest">
              <div className="bg-surface-container p-2.5 rounded-xl rounded-tl-none text-on-surface text-[13px] leading-relaxed shadow-sm">
                {"Namaste! 🙏 Ask me any question regarding rural artisan onboarding, voice listing, or buyer orders."}
              </div>
            </div>
            <div className="p-2.5 bg-surface-container border-t border-outline-variant/30 space-y-1.5">
              <div className="text-[11px] font-bold text-outline uppercase tracking-wider px-1">
                {"Quick Questions / ತ್ವರಿತ ಪ್ರಶ್ನೆಗಳು:"}
              </div>
              <div className="flex flex-wrap gap-1">
                <button className="faq-quick-btn text-left text-[11px] px-2.5 py-1 rounded-full bg-surface-container-high hover:bg-primary hover:text-on-primary text-on-surface transition-colors active:scale-95" data-q="how_add" type="button">
                  {"How do I add a product?"}
                </button>
                <button className="faq-quick-btn text-left text-[11px] px-2.5 py-1 rounded-full bg-surface-container-high hover:bg-primary hover:text-on-primary text-on-surface transition-colors active:scale-95" data-q="voice_cat" type="button">
                  {"How does voice catalog work?"}
                </button>
                <button className="faq-quick-btn text-left text-[11px] px-2.5 py-1 rounded-full bg-surface-container-high hover:bg-primary hover:text-on-primary text-on-surface transition-colors active:scale-95" data-q="fair_trade" type="button">
                  {"What is fair-trade pricing?"}
                </button>
                <button className="faq-quick-btn text-left text-[11px] px-2.5 py-1 rounded-full bg-surface-container-high hover:bg-primary hover:text-on-primary text-on-surface transition-colors active:scale-95" data-q="b2b_match" type="button">
                  {"How does B2B matching work?"}
                </button>
              </div>
            </div>
          </div>
          <button id="faq-chat-btn" className="h-14 px-4 rounded-full bg-primary text-on-primary shadow-xl hover:bg-primary-container active:scale-95 transition-transform flex items-center space-x-2 border-2 border-white" type="button">
            <MaterialIcon className="material-symbols-outlined text-[24px]">
              {"chat"}
            </MaterialIcon>
            <span className="font-label-md font-bold pr-1">
              {"FAQ & Voice AI"}
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-green-400 animate-pulse" />
          </button>
        </div>
      </main>
      {"\n\n"}
    </StitchScreen>
  );
}


