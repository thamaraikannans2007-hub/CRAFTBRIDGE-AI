import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { apiClient } from "../services/apiClient";
import { useAuth } from "../context/AuthContext";
import { getApiErrorMessage } from "../context/AuthContext";
import type { AccountRole, ArtisanProfile } from "../types/models";
import lakshmiPotter from "../assets/lakshmi-potter.jpeg";
import craftbridgeLogo from "../assets/craftbridge-logo.jpeg";
import { ImageWithFallback } from "./ImageWithFallback";

interface AccountMenuProps {
  roleHint: AccountRole;
  avatarSrc?: string;
  imageClassName?: string;
  buttonClassName?: string;
}

export function AccountMenu({ roleHint, avatarSrc, imageClassName = "h-8 w-8", buttonClassName = "h-11 w-11" }: AccountMenuProps) {
  const { user, isLoading, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState<ArtisanProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!open || !user || user.role !== "artisan") return;
    let active = true;
    setProfileLoading(true);
    setProfileError("");
    apiClient.get<ArtisanProfile>("/artisans/profile/")
      .then(({ data }) => { if (active) setProfile(data); })
      .catch((error: unknown) => {
        if (!active) return;
        if ((error as { response?: { status?: number } })?.response?.status === 404) {
          setProfile(null);
          return;
        }
        setProfileError(getApiErrorMessage(error));
      })
      .finally(() => { if (active) setProfileLoading(false); });
    return () => { active = false; };
  }, [open, retry, user]);

  const displayName = profile?.display_name || user?.full_name || user?.email || "Your account";
  const initials = displayName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "U";

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Open account profile"
        aria-haspopup="dialog"
        aria-expanded={open}
        className={`${buttonClassName} flex items-center justify-center rounded-full transition hover:ring-2 hover:ring-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}
        onClick={(event) => { event.stopPropagation(); setOpen((current) => !current); }}
      >
        {user?.role === "artisan" && profile?.profile_image_url
          ? <ImageWithFallback alt={`${displayName} profile`} className={`${imageClassName} rounded-full object-cover`} src={profile.profile_image_url} />
          : user
            ? <span className={`${imageClassName} flex items-center justify-center rounded-full bg-primary-fixed text-xs font-bold text-on-primary-fixed`}>{initials}</span>
            : <ImageWithFallback alt="Profile" className={`${imageClassName} rounded-full object-cover`} src={avatarSrc || (roleHint === "artisan" ? lakshmiPotter : craftbridgeLogo)} />}
      </button>

      {open && (
        <>
          <button type="button" aria-label="Close profile menu" className="fixed inset-0 z-[70] cursor-default" onClick={(event) => { event.stopPropagation(); setOpen(false); }} />
          <section role="dialog" aria-label="Account profile" className="absolute right-0 top-full z-[80] mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-xl border border-outline-variant/70 bg-surface p-4 text-left shadow-xl">
            {isLoading ? <p role="status" className="text-sm text-on-surface-variant">Loading account…</p> : user ? (
              <>
                <div className="flex items-start gap-3 border-b border-outline-variant/50 pb-3">
                  {user.role === "artisan" && profile?.profile_image_url
                    ? <ImageWithFallback alt="" className="h-10 w-10 rounded-full object-cover" src={profile.profile_image_url} />
                    : <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-xs font-bold text-on-primary-fixed">{initials}</span>}
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-sm font-semibold text-on-surface">{displayName}</h2>
                    <p className="truncate text-xs text-on-surface-variant">{user.email}</p>
                    <span className="mt-1 inline-flex rounded-full bg-secondary-container px-2 py-0.5 text-[11px] font-medium text-on-secondary-container">
                      {user.role === "artisan" ? "Artisan workspace" : "Buyer account"}
                    </span>
                    {user.is_demo_account && <span className="ml-1 mt-1 inline-flex rounded-full bg-primary-fixed px-2 py-0.5 text-[11px] font-semibold text-on-primary-fixed">Reviewer demo</span>}
                  </div>
                </div>
                {user.role === "artisan" && (
                  <div className="space-y-2 border-b border-outline-variant/50 py-3 text-sm">
                    {profileLoading ? <p role="status" className="text-on-surface-variant">Loading artisan profile…</p> : profileError ? (
                      <div className="space-y-2"><p role="alert" className="text-error text-xs">{profileError}</p><button type="button" className="text-xs font-semibold text-primary underline" onClick={() => setRetry((count) => count + 1)}>Retry</button></div>
                    ) : profile && (profile.craft || profile.location || profile.biography || profile.phone) ? (
                      <>
                        <p className="font-medium text-on-surface">{profile.craft}{profile.location ? ` · ${profile.location}` : ""}</p>
                        {profile.phone && <p className="text-xs text-on-surface-variant">{profile.phone}</p>}
                        {profile.biography && <p className="line-clamp-3 text-xs leading-relaxed text-on-surface-variant">{profile.biography}</p>}
                      </>
                    ) : <p className="text-xs text-on-surface-variant">Add your craft and location to complete your artisan profile.</p>}
                  </div>
                )}
                <div className="space-y-3 py-3 text-xs text-on-surface-variant">
                  <div className="flex justify-between gap-3"><span>Account type</span><span className="font-medium capitalize text-on-surface">{user.role === "customer" ? "Buyer" : user.role}</span></div>
                  <div className="flex justify-between gap-3"><span>Member since</span><time className="font-medium text-on-surface" dateTime={user.date_joined}>{new Date(user.date_joined).toLocaleDateString()}</time></div>
                </div>
                <div className="flex items-center justify-between border-t border-outline-variant/50 pt-3">
                  <button type="button" className="text-xs font-semibold text-primary hover:underline" onClick={(event) => { event.stopPropagation(); navigate(user.role === "artisan" ? "/artisan/home" : "/marketplace"); setOpen(false); }}>
                    Open {user.role === "artisan" ? "artisan workspace" : "marketplace"}
                  </button>
                  <button type="button" className="text-xs font-semibold text-on-surface-variant hover:text-error" onClick={async (event) => { event.stopPropagation(); await logout(); setOpen(false); navigate("/"); }}>
                    Sign out
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-3">
                <div><h2 className="text-sm font-semibold text-on-surface">Your {roleHint === "artisan" ? "artisan" : "buyer"} account</h2><p className="mt-1 text-xs leading-relaxed text-on-surface-variant">Sign in to view your account and profile information.</p></div>
                <button type="button" className="w-full rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-on-primary hover:bg-primary-container" onClick={(event) => { event.stopPropagation(); setOpen(false); navigate("/"); }}>
                  Go to sign in
                </button>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
