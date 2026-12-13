export interface BrowserSpeechAlternativeLike {
  transcript: string;
}

export interface BrowserSpeechResultLike {
  0: BrowserSpeechAlternativeLike;
  isFinal: boolean;
  length: number;
}

export interface BrowserSpeechEventLike extends Event {
  resultIndex: number;
  results: ArrayLike<BrowserSpeechResultLike>;
}

export interface BrowserSpeechErrorLike extends Event {
  error: string;
}

export interface BrowserSpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: BrowserSpeechEventLike) => void) | null;
  onerror: ((event: BrowserSpeechErrorLike) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type BrowserSpeechConstructor = new () => BrowserSpeechRecognitionLike;
type SpeechWindow = Window & {
  SpeechRecognition?: BrowserSpeechConstructor;
  webkitSpeechRecognition?: BrowserSpeechConstructor;
};

export function createBrowserSpeechRecognition(language: string): BrowserSpeechRecognitionLike | null {
  if (typeof window === "undefined" || !window.isSecureContext) return null;
  const speechWindow = window as SpeechWindow;
  const Constructor = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
  if (!Constructor) return null;

  const recognition = new Constructor();
  recognition.lang = language;
  recognition.continuous = true;
  recognition.interimResults = true;
  return recognition;
}

export function browserSpeechErrorMessage(code: string): string {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "Microphone or speech recognition permission was denied. Allow access in your browser settings and try again.";
    case "audio-capture":
      return "The browser could not access a microphone. Connect a microphone and try again.";
    case "no-speech":
      return "No speech was detected. Try speaking closer to the microphone.";
    case "network":
      return "The browser speech service is unavailable. Try again later or switch back to Groq when its free tier is available.";
    default:
      return "Browser speech recognition stopped unexpectedly. Try again or switch to Groq when its free tier is available.";
  }
}

export function isBrowserSpeechSupported(): boolean {
  return createBrowserSpeechRecognition("en-IN") !== null;
}
