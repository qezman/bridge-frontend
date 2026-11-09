import type { CreateTransferPayload, DeepHealth, RatesSnapshot, Transfer } from "../types/api";

const DEFAULT_TIMEOUT_MS = 10_000;
const REGION_HEADER = "x-served-by-region";

type ResponseListener = (event: { region: string | null; response: Response }) => void;

const responseListeners = new Set<ResponseListener>();

// Every response reports its serving region; listeners drive the region pill and toast.
export const onResponse = (listener: ResponseListener) => {
  responseListeners.add(listener);
  return () => {
    responseListeners.delete(listener);
  };
};

type ApiErrorKind = "network" | "http";

interface ApiErrorInit {
  kind: ApiErrorKind;
  status?: number;
  code?: string | null;
  message: string;
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number;
  readonly code: string | null;

  constructor({ kind, status = 0, code = null, message }: ApiErrorInit) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
    this.code = code;
  }

  get isReadOnly() {
    return this.code === "read_only_mode";
  }

  get isNotFound() {
    return this.status === 404;
  }

  // Safe to send again with the same Idempotency-Key
  get isRetryable() {
    if (this.kind === "network") return true;
    if (this.isReadOnly) return false;
    return this.status >= 500 || this.status === 409 || this.status === 429;
  }
}

export const isNotFoundError = (error: unknown) => error instanceof ApiError && error.isNotFound;

interface RequestOptions {
  method?: "GET" | "POST";
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  timeoutMs?: number;
}

interface ErrorBody {
  error?: { code?: string; message?: string };
}

function linkSignals(controller: AbortController, signal?: AbortSignal) {
  if (!signal) return;
  if (signal.aborted) controller.abort(signal.reason);
  else signal.addEventListener("abort", () => controller.abort(signal.reason), { once: true });
}

export async function request<T>(
  path: string,
  { method = "GET", body, headers, signal, timeoutMs }: RequestOptions = {},
) {
  const controller = new AbortController();
  linkSignals(controller, signal);
  const timer = setTimeout(() => controller.abort(), timeoutMs ?? DEFAULT_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(path, {
      method,
      signal: controller.signal,
      headers: {
        accept: "application/json",
        ...(body !== undefined && { "content-type": "application/json" }),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (cause) {
    if (signal?.aborted) throw cause;
    const message = cause instanceof Error ? cause.message : "Network request failed";
    throw new ApiError({ kind: "network", message });
  } finally {
    clearTimeout(timer);
  }

  const region = response.headers.get(REGION_HEADER);
  responseListeners.forEach((listener) => listener({ region, response }));

  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const error = (data as ErrorBody | null)?.error;
    throw new ApiError({
      kind: "http",
      status: response.status,
      code: error?.code ?? null,
      message: error?.message ?? response.statusText,
    });
  }
  return { data: data as T, headers: response.headers, status: response.status };
}

type CallOptions = Pick<RequestOptions, "signal" | "timeoutMs">;

export const api = {
  rates: (options?: CallOptions) => request<RatesSnapshot>("/rates", options).then((r) => r.data),

  transfer: (id: string, options?: CallOptions) =>
    request<Transfer>(`/transfers/${encodeURIComponent(id)}`, options).then((r) => r.data),

  transfers: ({ limit = 20, ...options }: CallOptions & { limit?: number } = {}) =>
    request<{ transfers: Transfer[] }>(`/transfers?limit=${limit}`, options).then(
      (r) => r.data.transfers,
    ),

  deepHealth: (options?: CallOptions) =>
    request<DeepHealth>("/health/deep", { timeoutMs: 5_000, ...options }).then((r) => r.data),

  createTransfer: (
    payload: CreateTransferPayload,
    { idempotencyKey, ...options }: CallOptions & { idempotencyKey: string },
  ) =>
    request<Transfer>("/transfers", {
      method: "POST",
      body: payload,
      headers: { "idempotency-key": idempotencyKey },
      ...options,
    }).then((r) => ({
      transfer: r.data,
      replayed: r.headers.get("idempotent-replay") === "true",
    })),
};
