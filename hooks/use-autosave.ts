import { useState, useEffect, useRef, useCallback } from "react";

export type AutosaveStatus = "idle" | "saving" | "saved" | "error";

export function useAutosave<T>(
  data: T,
  onSave: (data: T) => Promise<void>,
  delay = 3000
) {
  const [status, setStatus] = useState<AutosaveStatus>("idle");
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // Keep latest onSave stable without adding it as a dep that resets the timer
  const onSaveRef = useRef(onSave);
  useEffect(() => {
    onSaveRef.current = onSave;
  });

  useEffect(() => {
    clearTimeout(timeoutRef.current);
    setStatus("idle");

    timeoutRef.current = setTimeout(async () => {
      setStatus("saving");
      try {
        await onSaveRef.current(data);
        setStatus("saved");
      } catch {
        setStatus("error");
      }
    }, delay);

    return () => clearTimeout(timeoutRef.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, delay]);

  const saveNow = useCallback(async () => {
    clearTimeout(timeoutRef.current);
    setStatus("saving");
    try {
      await onSaveRef.current(data);
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }, [data]);

  return { status, saveNow };
}
