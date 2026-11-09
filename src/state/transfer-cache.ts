import type { Transfer } from "../types/api";

// The just-created transfer, so the status screen renders instantly instead of a skeleton
const cache = new Map<string, Transfer>();

export const cacheTransfer = (transfer: Transfer) => cache.set(transfer.id, transfer);
export const cachedTransfer = (id: string) => cache.get(id);
