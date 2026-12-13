import { MaterialIcon } from "../MaterialIcon";
import { TranscriptionStatus } from "./TranscriptionStatus";

interface TranscriptionEditorProps {
  phase: "idle" | "loading" | "ready" | "error";
  translationPhase: "idle" | "loading" | "ready" | "error";
  originalTranscription: string;
  englishTranscription: string;
  detectedLanguage: string | null;
  translated: boolean;
  englishManuallyEdited: boolean;
  provider: "groq" | "browser" | null;
  translationError: string;
  helperMessage: string;
  onEnglishChange: (value: string) => void;
  onCopyOriginal: () => void;
}

export function TranscriptionEditor({
  phase, translationPhase, originalTranscription, englishTranscription,
  detectedLanguage, translated, englishManuallyEdited, provider, translationError, helperMessage,
  onEnglishChange, onCopyOriginal,
}: TranscriptionEditorProps) {
  return (
    <>
      <section aria-labelledby="transcript-step-heading" className="rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${phase === "ready" ? "bg-tertiary text-on-tertiary" : "bg-primary text-on-primary"}`}>2</span>
            <div>
              <h3 id="transcript-step-heading" className="font-semibold text-on-surface">Review original transcription</h3>
              <p className="text-xs text-on-surface-variant">The source transcription stays separate from the English text.</p>
            </div>
          </div>
          {phase === "ready" && <span className="shrink-0 rounded-full bg-secondary-container px-2.5 py-1 text-xs font-medium text-on-secondary-container">{detectedLanguage ? `${provider === "browser" ? "Selected" : "Detected"}: ${detectedLanguage}` : "Language not detected"}</span>}
        </div>

        {phase === "loading" ? <TranscriptionStatus phase="loading" provider={provider} message="Transcribing your recording..." className="min-h-28 justify-center" /> : phase === "ready" ? (
          <textarea value={originalTranscription} readOnly rows={5} maxLength={16000} aria-label="Original speech transcription" className="w-full resize-y rounded-xl border border-outline-variant bg-surface p-3.5 text-sm leading-relaxed text-on-surface outline-none" placeholder="Your transcription will appear here." />
        ) : (
          <div className="flex min-h-28 flex-col items-center justify-center rounded-xl bg-surface p-4 text-center text-sm text-on-surface-variant"><MaterialIcon className="mb-2 text-[24px] text-outline">subject</MaterialIcon>Your actual transcription will appear here after audio processing.</div>
        )}
        {phase === "ready" && <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-on-surface-variant"><span>Original transcription · {originalTranscription.length}/16,000</span><button type="button" onClick={onCopyOriginal} className="inline-flex min-h-8 items-center gap-1 rounded-md px-2 font-semibold text-primary hover:bg-primary/5"><MaterialIcon className="text-[16px]">content_copy</MaterialIcon>Copy original</button></div>}
      </section>

      <section aria-labelledby="translation-step-heading" className="rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex items-center gap-3">
          <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${translationPhase === "ready" ? "bg-tertiary text-on-tertiary" : "bg-primary text-on-primary"}`}>3</span>
          <div>
            <h3 id="translation-step-heading" className="font-semibold text-on-surface">Prepare English text</h3>
            <p className="text-xs text-on-surface-variant">Groq translates non-English audio directly. You can edit this English text without changing the source transcription.</p>
          </div>
        </div>

        {phase === "loading" || translationPhase === "loading" ? (
          <TranscriptionStatus phase="loading" provider={provider} message={translationPhase === "loading" ? "Translating the original audio to English..." : "Waiting for transcription..."} className="min-h-20 justify-center" />
        ) : phase === "ready" ? (
          <textarea value={englishTranscription} onChange={(event) => onEnglishChange(event.target.value)} rows={4} maxLength={16000} aria-label="Editable English transcription" className="w-full resize-y rounded-xl border border-outline-variant bg-surface p-3.5 text-sm leading-relaxed text-on-surface outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15" placeholder="Enter the English product details here." />
        ) : (
          <div className="flex min-h-20 items-center justify-center rounded-xl bg-surface p-4 text-center text-sm text-on-surface-variant">The English version will appear after transcription.</div>
        )}

        {phase === "ready" && <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-on-surface-variant">
          <span>{translationError || helperMessage || (translated ? "Translated from the original audio by Groq." : englishManuallyEdited ? "English text entered or edited by the artisan." : "English speech is reused without translation.")}</span>
          <span>{englishTranscription.length}/16,000</span>
        </div>}
        {provider && phase === "ready" && <TranscriptionStatus phase={translationError ? "error" : "ready"} provider={provider} message={translationError || (translated ? "English translation ready" : provider === "browser" && detectedLanguage !== "en" ? (englishManuallyEdited ? "English text was entered manually." : "Browser Speech does not translate. Enter the English text manually.") : englishManuallyEdited ? "English text entered or edited by the artisan." : "English text is ready")} className="mt-3" />}
      </section>
    </>
  );
}
