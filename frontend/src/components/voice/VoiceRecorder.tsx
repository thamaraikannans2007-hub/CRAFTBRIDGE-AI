import { useRef, type ChangeEvent } from "react";
import { MaterialIcon } from "../MaterialIcon";
import { AudioPreview } from "./AudioPreview";
import { LanguageSelector } from "./LanguageSelector";
import { TranscriptionStatus } from "./TranscriptionStatus";

export type VoiceProviderMode = "groq" | "browser";
export type VoiceRecordingPhase = "idle" | "requesting" | "recording" | "ready";

interface VoiceRecorderProps {
  mode: VoiceProviderMode;
  recordingPhase: VoiceRecordingPhase;
  duration: number;
  fileName: string;
  audioPreviewUrl: string;
  hasAudio: boolean;
  language: string;
  transcriptionPhase: "idle" | "loading" | "ready" | "error";
  uploadProgress: number | null;
  browserSupported: boolean;
  groqUnavailable: boolean;
  statusMessage?: string;
  onLanguageChange: (language: string) => void;
  onChooseBrowser: () => void;
  onChooseGroq: () => void;
  onStart: () => void;
  onStop: () => void;
  onUpload: (file: File) => void;
  onClear: () => void;
  onTranscribe: () => void;
  onAudioDuration: (duration: number) => void;
}

const MAX_RECORDING_SECONDS = 90;

function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const remainder = (seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainder}`;
}

export function VoiceRecorder({
  mode, recordingPhase, duration, fileName, audioPreviewUrl, hasAudio, language,
  transcriptionPhase, uploadProgress, browserSupported, groqUnavailable, statusMessage,
  onLanguageChange, onChooseBrowser, onChooseGroq, onStart, onStop, onUpload,
  onClear, onTranscribe, onAudioDuration,
}: VoiceRecorderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (file) onUpload(file);
  };

  return (
    <section aria-labelledby="voice-step-heading" className="rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-on-primary">1</span>
        <div>
          <h3 id="voice-step-heading" className="font-semibold text-on-surface">Record or upload your description</h3>
          <p className="text-xs text-on-surface-variant">Groq sends audio directly from Django for transcription. Recordings are not saved as product files.</p>
        </div>
      </div>

      <div className="mb-4 rounded-xl border border-outline-variant/60 bg-surface p-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-on-surface">Speech recognition provider</p>
            <p className="text-xs text-on-surface-variant">CraftBridge never silently switches to another API.</p>
          </div>
          <span className="rounded-full bg-secondary-container px-2.5 py-1 text-xs font-semibold text-on-secondary-container">
            {mode === "groq" ? "Groq Whisper Large V3" : "Browser Speech"}
          </span>
        </div>
        {mode === "browser" ? (
          <div className="mt-3 space-y-3">
            <LanguageSelector value={language} onChange={onLanguageChange} disabled={recordingPhase === "recording"} />
            <p className="text-xs leading-relaxed text-on-surface-variant">Browser mode does not upload audio to CraftBridge. Speech may be processed by your browser’s speech service; language support varies, and this is not guaranteed to work offline or remain permanently free.</p>
            <button type="button" disabled={recordingPhase === "recording"} onClick={onChooseGroq} className="min-h-9 rounded-lg px-2 text-sm font-semibold text-primary transition hover:bg-primary/5 disabled:opacity-50">Switch back to Groq</button>
          </div>
        ) : groqUnavailable ? (
          <div className="mt-3 rounded-lg bg-surface-container-low p-3">
            <p className="text-xs leading-relaxed text-on-surface-variant">Groq is currently unavailable. You can explicitly switch to browser speech recognition; it may use an online browser service and does not send audio to Django.</p>
            {!browserSupported && <p className="mt-2 text-xs font-medium text-error">This browser does not expose SpeechRecognition in a secure context. Use localhost or HTTPS, or try a supported browser.</p>}
            <button type="button" disabled={!browserSupported || recordingPhase === "recording"} onClick={onChooseBrowser} className="mt-3 inline-flex min-h-9 items-center gap-2 rounded-lg border border-outline-variant bg-surface px-3 text-sm font-semibold text-primary transition hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-50">
              <MaterialIcon className="text-[18px]">record_voice_over</MaterialIcon>
              Use browser speech instead
            </button>
          </div>
        ) : (
          <p className="mt-2 text-xs leading-relaxed text-on-surface-variant">Browser recognition appears here only after Groq is unavailable. The app never switches providers automatically.</p>
        )}
      </div>

      <div className="flex min-h-44 flex-col items-center justify-center rounded-xl bg-surface-container p-5 text-center">
        {recordingPhase === "recording" ? (
          <>
            <div className="relative mb-3 flex h-20 w-20 items-center justify-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-error/15" />
              <span className="absolute inset-2 animate-pulse rounded-full bg-error/20" />
              <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-error text-on-error shadow-md"><MaterialIcon className="text-[28px]">mic</MaterialIcon></div>
            </div>
            <p className="text-sm font-semibold text-on-surface">{mode === "browser" ? "Listening in your browser" : "Recording your description"}</p>
            <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-primary">{formatDuration(duration)} / {formatDuration(MAX_RECORDING_SECONDS)}</p>
            <button type="button" onClick={onStop} className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg bg-on-surface px-4 text-sm font-semibold text-surface transition hover:opacity-90">
              <MaterialIcon className="text-[18px]">stop</MaterialIcon> Stop recording
            </button>
          </>
        ) : recordingPhase === "requesting" ? (
          <div role="status" className="flex flex-col items-center gap-3 text-sm text-on-surface-variant"><span className="h-8 w-8 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />Requesting microphone access...</div>
        ) : (
          <>
            <button type="button" disabled={mode === "browser" && !browserSupported} onClick={onStart} className="group flex h-16 w-16 items-center justify-center rounded-full bg-primary text-on-primary shadow-md transition hover:bg-primary-container active:scale-95 disabled:cursor-not-allowed disabled:opacity-50" aria-label="Start recording">
              <MaterialIcon className="text-[30px]">mic</MaterialIcon>
            </button>
            <p className="mt-3 text-sm font-semibold text-on-surface">{hasAudio ? "Recording ready" : mode === "browser" ? "Tap to start browser recognition" : "Tap to start recording"}</p>
            <p className="mt-1 text-xs text-on-surface-variant">{mode === "browser" ? "Browser recognition requires microphone permission." : "Microphone permission will be requested by your browser. Maximum recording length is 90 seconds."}</p>
          </>
        )}
      </div>

      {mode === "groq" && <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => inputRef.current?.click()} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-outline-variant bg-surface px-3 text-sm font-medium text-on-surface transition hover:bg-surface-container">
            <MaterialIcon className="text-[18px]">upload_file</MaterialIcon>Upload audio
          </button>
          <input ref={inputRef} type="file" accept="audio/*,.m4a,.mpga,.flac,.aac" className="sr-only" onChange={handleFile} aria-label="Choose an audio file" />
          {hasAudio && <button type="button" onClick={onClear} className="inline-flex min-h-10 items-center gap-1 rounded-lg px-3 text-sm font-medium text-primary transition hover:bg-primary/5"><MaterialIcon className="text-[18px]">replay</MaterialIcon>Re-record</button>}
        </div>
        {hasAudio && <span className="max-w-full truncate text-xs text-on-surface-variant" title={fileName}>{fileName}{duration > 0 ? ` · ${formatDuration(duration)}` : ""}</span>}
      </div>}

      {mode === "groq" && audioPreviewUrl && <AudioPreview src={audioPreviewUrl} duration={duration} onDuration={onAudioDuration} />}

      {mode === "groq" && hasAudio && recordingPhase !== "recording" && <button type="button" disabled={transcriptionPhase === "loading"} onClick={onTranscribe} className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-secondary-container px-4 text-sm font-semibold text-on-secondary-container transition hover:bg-secondary-fixed disabled:cursor-wait disabled:opacity-60">
        {transcriptionPhase === "loading" ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-on-secondary-container/20 border-t-on-secondary-container" />{uploadProgress !== null && uploadProgress < 100 ? `Uploading audio ${uploadProgress}%...` : "Groq is transcribing your audio..."}</> : <><MaterialIcon className="text-[18px]">transcribe</MaterialIcon>Transcribe with Groq</>}
      </button>}
      {mode === "groq" && transcriptionPhase === "loading" && uploadProgress !== null && <progress aria-label="Audio upload progress" max={100} value={uploadProgress} className="mt-2 h-2 w-full accent-primary" />}

      {mode === "browser" && <TranscriptionStatus phase={recordingPhase === "recording" || recordingPhase === "requesting" ? "loading" : transcriptionPhase} provider="browser" message={statusMessage || (recordingPhase === "recording" ? "Listening; no audio is being sent to Django." : "Browser Speech selected. Start recording to transcribe here.")} className="mt-3" />}
    </section>
  );
}
