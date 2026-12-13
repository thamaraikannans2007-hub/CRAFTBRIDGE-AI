import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

interface FeedbackContextValue {
  announce: (message: string) => void;
}

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState("");

  const announce = useCallback((nextMessage: string) => {
    setMessage(nextMessage);
    window.setTimeout(() => setMessage((current) => current === nextMessage ? "" : current), 2800);
  }, []);

  return (
    <FeedbackContext.Provider value={{ announce }}>
      {children}
      <div aria-live="polite" aria-atomic="true" className="pointer-events-none fixed inset-x-4 bottom-24 z-[100] flex justify-center">
        {message && <div className="rounded-lg bg-on-surface px-4 py-3 text-sm font-medium text-surface shadow-xl">{message}</div>}
      </div>
    </FeedbackContext.Provider>
  );
}

export function useFeedback(): FeedbackContextValue {
  const value = useContext(FeedbackContext);
  if (!value) throw new Error("useFeedback must be used inside FeedbackProvider");
  return value;
}
