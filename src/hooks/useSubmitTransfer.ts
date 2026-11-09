import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError } from "../lib/api";
import { backoffDelay } from "../lib/backoff";
import { markReadOnly } from "../state/service-status";
import type { CreateTransferPayload, Transfer } from "../types/api";

const AUTO_RETRIES = 5; // about 30 seconds: 1s, 2s, 4s, 8s, 15s

export type SubmitState =
  | { phase: "idle" | "sending"; attempt: number }
  // retryAt is null while offline; the retry fires when the device is back online
  | { phase: "waiting"; attempt: number; retryAt: number | null; delay?: number }
  // stalled: automatic retries used up; readOnly: 503 read_only_mode, so no retry loop
  | { phase: "stalled" | "readOnly"; attempt: number }
  // a 4xx that retrying won't fix
  | { phase: "failed"; attempt: number; error: ApiError };

export type SubmitPhase = SubmitState["phase"];

interface Job {
  payload: CreateTransferPayload;
  key: string;
  attempt: number;
}

const UNCONFIRMED: SubmitPhase[] = ["sending", "waiting", "stalled"];

// Every attempt reuses the same Idempotency-Key, so a lost response is replayed, never charged twice
export function useSubmitTransfer({ onSuccess }: { onSuccess: (transfer: Transfer) => void }) {
  const [state, setState] = useState<SubmitState>({ phase: "idle", attempt: 0 });
  const stateRef = useRef(state);
  stateRef.current = state;
  const onSuccessRef = useRef(onSuccess);
  onSuccessRef.current = onSuccess;

  const job = useRef<Job | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const mounted = useRef(false);

  const run = useCallback(async (attempt: number) => {
    clearTimeout(timer.current);
    const current = job.current;
    if (!current) return;
    current.attempt = attempt;
    setState({ phase: "sending", attempt });

    try {
      const { transfer } = await api.createTransfer(current.payload, {
        idempotencyKey: current.key,
      });
      if (mounted.current) onSuccessRef.current(transfer);
    } catch (error) {
      if (!mounted.current) return;
      if (!(error instanceof ApiError)) throw error;

      if (error.isReadOnly) {
        markReadOnly();
        setState({ phase: "readOnly", attempt });
      } else if (!error.isRetryable) {
        setState({ phase: "failed", attempt, error });
      } else if (attempt >= AUTO_RETRIES) {
        setState({ phase: "stalled", attempt });
      } else if (!navigator.onLine) {
        setState({ phase: "waiting", attempt, retryAt: null });
      } else {
        const delay = backoffDelay(attempt);
        setState({ phase: "waiting", attempt, retryAt: Date.now() + delay, delay });
        timer.current = setTimeout(() => void run(attempt + 1), delay);
      }
    }
  }, []);

  const submit = useCallback(
    (payload: CreateTransferPayload, key: string) => {
      job.current = { payload, key, attempt: 0 };
      void run(0);
    },
    [run],
  );

  // A manual "Try again" also restarts the automatic retries
  const retryNow = useCallback(() => {
    if (!job.current) return;
    const { attempt } = job.current;
    void run(attempt >= AUTO_RETRIES ? 1 : attempt + 1);
  }, [run]);

  useEffect(() => {
    mounted.current = true;
    const onOnline = () => {
      const { phase } = stateRef.current;
      if (phase === "waiting" || phase === "stalled") retryNow();
    };
    window.addEventListener("online", onOnline);
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
      window.removeEventListener("online", onOnline);
    };
  }, [retryNow]);

  // Leaving while a transfer is unconfirmed would lose track of it
  const unconfirmed = UNCONFIRMED.includes(state.phase);
  useEffect(() => {
    if (!unconfirmed) return undefined;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unconfirmed]);

  return { ...state, submit, retryNow };
}

export type Submission = ReturnType<typeof useSubmitTransfer>;
