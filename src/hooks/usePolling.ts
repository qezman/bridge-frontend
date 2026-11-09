import { useCallback, useEffect, useRef, useState } from "react";

export type PollStatus = "loading" | "success" | "error";

interface PollState<T> {
  data: T | undefined;
  error: unknown;
  status: PollStatus;
  failures: number;
}

interface PollOptions<T> {
  key: string;
  interval?: number;
  maxInterval?: number;
  shouldStop?: (data: T) => boolean;
  isFatal?: (error: unknown) => boolean;
  initialData?: T;
}

// Polls until shouldStop; failures back off to maxInterval, and it pauses while the tab is hidden
export function usePolling<T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  { key, interval = 3_000, maxInterval = 30_000, shouldStop, isFatal, initialData }: PollOptions<T>,
) {
  const [state, setState] = useState<PollState<T>>(() => ({
    data: initialData,
    error: null,
    status: initialData === undefined ? "loading" : "success",
    failures: 0,
  }));
  const [restarts, setRestarts] = useState(0);

  const latest = useRef({ fetcher, shouldStop, isFatal });
  latest.current = { fetcher, shouldStop, isFatal };

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let controller: AbortController | undefined;
    let delay = interval;
    let failures = 0;
    let parked = false;

    const schedule = (ms: number) => {
      clearTimeout(timer);
      timer = setTimeout(tick, ms);
    };

    async function tick() {
      if (cancelled) return;
      if (document.hidden) {
        parked = true;
        return;
      }
      controller = new AbortController();
      try {
        const data = await latest.current.fetcher(controller.signal);
        if (cancelled) return;
        failures = 0;
        delay = interval;
        setState({ data, error: null, status: "success", failures: 0 });
        if (latest.current.shouldStop?.(data)) return;
      } catch (error) {
        if (cancelled) return;
        failures += 1;
        delay = Math.min(delay * 2, maxInterval);
        setState((s) => ({
          ...s,
          error,
          status: s.data === undefined ? "error" : s.status,
          failures,
        }));
        if (latest.current.isFatal?.(error)) return;
      }
      schedule(delay);
    }

    // Visible again resumes a parked poll; back online retries now instead of waiting out the backoff
    const wake = () => {
      if (cancelled || document.hidden) return;
      if (parked) {
        parked = false;
        void tick();
      } else if (failures > 0) {
        schedule(0);
      }
    };

    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", wake);
    void tick();

    return () => {
      cancelled = true;
      clearTimeout(timer);
      controller?.abort();
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("online", wake);
    };
  }, [key, interval, maxInterval, restarts]);

  const retry = useCallback(() => {
    setState((s) => ({ ...s, status: s.data === undefined ? "loading" : s.status }));
    setRestarts((n) => n + 1);
  }, []);

  return { ...state, retry };
}
