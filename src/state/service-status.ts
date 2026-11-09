import { CircleCheck, Server } from "lucide-react";
import { api, onResponse } from "../lib/api";
import { createStore } from "../lib/store";
import { strings } from "../content/strings";
import type { DbState } from "../types/api";
import { showToast } from "./toasts";

const CHECK_EVERY_MS = 30_000;
const CHECK_DEGRADED_EVERY_MS = 10_000;

export type DbStatus = DbState | "unknown";
export type ServiceTone = "ok" | "warning" | "error" | "unknown";

export interface ServiceState {
  region: string | null;
  homeRegion: string | null;
  db: DbStatus;
  switches: number;
}

export const serviceStore = createStore<ServiceState>({
  region: null,
  homeRegion: null,
  db: "unknown",
  switches: 0,
});

const TONES: Record<DbStatus, ServiceTone> = {
  ok: "ok",
  read_only: "warning",
  down: "error",
  unknown: "unknown",
};

export const dbTone = (db: DbStatus) => TONES[db];

export const isSendingPaused = (state: ServiceState) => state.db === "read_only";

let timer: ReturnType<typeof setTimeout> | undefined;
let running = false;

function setRegion(region: string | null) {
  if (!region) return;
  const { region: current, homeRegion } = serviceStore.get();
  if (region === current) return;

  serviceStore.set((s) => ({
    ...s,
    region,
    homeRegion: s.homeRegion ?? region,
    switches: current ? s.switches + 1 : s.switches,
  }));

  if (current) {
    const message = region === homeRegion ? strings.region.switchedBack : strings.region.switched;
    showToast(message, { icon: Server });
  }
}

function setDb(db: DbStatus) {
  const previous = serviceStore.get().db;
  if (db === previous) return;
  serviceStore.set((s) => ({ ...s, db }));
  if (previous === "read_only" && db === "ok") {
    showToast(strings.readOnly.recovered, { tone: "success", icon: CircleCheck });
  }
  scheduleCheck(db === "ok" ? CHECK_EVERY_MS : CHECK_DEGRADED_EVERY_MS);
}

// A write came back 503 read_only_mode: pause sending straight away
export const markReadOnly = () => setDb("read_only");

function scheduleCheck(ms: number) {
  if (!running) return;
  clearTimeout(timer);
  timer = setTimeout(check, ms);
}

async function check() {
  if (document.hidden) return scheduleCheck(CHECK_EVERY_MS);
  try {
    const { db } = await api.deepHealth();
    setDb(db);
  } catch {
    // Offline or region down: keep the last known state until the next response
  }
  const { db } = serviceStore.get();
  scheduleCheck(db === "ok" ? CHECK_EVERY_MS : CHECK_DEGRADED_EVERY_MS);
}

// Every API response updates the region; the database mode is polled, faster while degraded
export function startServiceMonitor() {
  running = true;
  const stopListening = onResponse(({ region }) => setRegion(region));
  const onVisible = () => {
    if (!document.hidden) void check();
  };
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("online", check);
  void check();

  return () => {
    running = false;
    clearTimeout(timer);
    stopListening();
    document.removeEventListener("visibilitychange", onVisible);
    window.removeEventListener("online", check);
  };
}
