interface TranscriptionStatusProps {
  phase: "idle" | "loading" | "ready" | "error";
  provider?: "groq" | "browser" | null;
  message?: string;
  className?: string;
}

export function TranscriptionStatus({ phase, provider, message, className = "" }: TranscriptionStatusProps) {
  const isLoading = phase === "loading";
  const role = phase === "error" ? "alert" : isLoading || phase === "ready" ? "status" : undefined;
  return (
    <div role={role} className={`flex min-h-10 items-center gap-2 rounded-lg bg-surface px-3 py-2 text-sm ${phase === "error" ? "text-error" : "text-on-surface-variant"} ${className}`}>
      {isLoading && <span aria-hidden="true" className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />}
      {provider && <span className="shrink-0 rounded-full bg-secondary-container px-2 py-0.5 text-xs font-semibold text-on-secondary-container">{provider === "groq" ? "Groq Whisper" : "Browser Speech"}</span>}
      {message && <span>{message}</span>}
    </div>
  );
}
