import { useEffect } from "react";
import { matchRoute, usePathname, type Route } from "./lib/router";
import { startServiceMonitor } from "./state/service-status";
import { AppShell } from "./components/AppShell";
import { AmountStep } from "./screens/send/AmountStep";
import { RecipientStep } from "./screens/send/RecipientStep";
import { ReviewStep } from "./screens/send/ReviewStep";
import { TransferStatus } from "./screens/TransferStatus";
import { Activity } from "./screens/Activity";
import { NotFound } from "./screens/NotFound";

// Client routes avoid API paths, so a refresh on any screen gets index.html from Fastify
const ROUTES: Route[] = [
  { path: "/", render: () => <AmountStep /> },
  { path: "/send/recipient", render: () => <RecipientStep /> },
  { path: "/send/review", render: () => <ReviewStep /> },
  { path: "/track/:id", render: ({ id = "" }) => <TransferStatus key={id} id={id} /> },
  { path: "/activity", render: () => <Activity /> },
];

export function App() {
  const pathname = usePathname();
  const match = matchRoute(ROUTES, pathname);

  useEffect(() => startServiceMonitor(), []);

  return <AppShell>{match ? match.route.render(match.params) : <NotFound />}</AppShell>;
}
