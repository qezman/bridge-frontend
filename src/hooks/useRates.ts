import { api } from "../lib/api";
import type { RatesSnapshot } from "../types/api";
import { usePolling } from "./usePolling";

// Rates are fixed for the session: fetched once, shared, retried with backoff until they load
let cached: RatesSnapshot | undefined;

export const useRates = () =>
  usePolling(
    async (signal) => {
      cached ??= await api.rates({ signal });
      return cached;
    },
    { key: "rates", shouldStop: () => true, initialData: cached },
  );
