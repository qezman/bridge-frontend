import { useState, type ReactNode } from "react";
import { History, Send, type LucideIcon } from "lucide-react";
import { Link, usePathname } from "../lib/router";
import { cx } from "../lib/cx";
import { strings } from "../content/strings";
import { BrandMark } from "./BrandMark";
import { RegionPill } from "./RegionPill";
import { RegionSheet } from "./RegionSheet";
import { Toaster } from "./Toaster";

type Section = "send" | "activity";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  section: Section;
}

const NAV_ITEMS: NavItem[] = [
  { to: "/", label: strings.nav.send, icon: Send, section: "send" },
  { to: "/activity", label: strings.nav.activity, icon: History, section: "activity" },
];

const sectionFor = (pathname: string): Section =>
  pathname.startsWith("/activity") || pathname.startsWith("/track") ? "activity" : "send";

type NavVariant = "top" | "tabs";

const LINK =
  "group inline-flex items-center font-bold text-ink-soft no-underline [-webkit-tap-highlight-color:transparent]";

// Phones get a thumb-reach tab bar; from md up the nav moves into the header
const NAV: Record<NavVariant, { nav: string; link: string; icon: string }> = {
  top: {
    nav: "hidden md:mr-auto md:ml-8 md:flex md:gap-1",
    link: "min-h-tap gap-2 rounded-pill px-4 hover:bg-surface-sunken aria-[current=page]:bg-accent-soft aria-[current=page]:text-accent-text",
    icon: "grid place-items-center",
  },
  tabs: {
    nav: "fixed inset-x-0 bottom-0 z-30 grid h-[calc(var(--spacing-bar)+env(safe-area-inset-bottom))] grid-cols-2 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden",
    link: "flex-col justify-center gap-0.5 text-xs aria-[current=page]:text-ink",
    icon: "grid h-[30px] w-14 place-items-center rounded-pill transition-colors duration-150 ease-standard group-aria-[current=page]:bg-accent-soft group-aria-[current=page]:text-accent-text",
  },
};

function NavLinks({ variant, current }: { variant: NavVariant; current: Section }) {
  const styles = NAV[variant];
  return (
    <nav className={styles.nav} aria-label={strings.nav.label}>
      {NAV_ITEMS.map(({ to, label, icon: Icon, section }) => (
        <Link
          key={to}
          to={to}
          className={cx(LINK, styles.link)}
          aria-current={current === section ? "page" : undefined}
        >
          <span className={styles.icon}>
            <Icon size={20} aria-hidden="true" />
          </span>
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [regionOpen, setRegionOpen] = useState(false);
  const current = sectionFor(usePathname());

  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr_auto]">
      <a
        className="absolute top-2 left-2 z-50 -translate-y-[200%] rounded-pill bg-surface-inverse px-4 py-3 font-bold text-ink-inverse focus:translate-y-0"
        href="#main"
      >
        {strings.app.skipToContent}
      </a>

      <header className="sticky top-0 z-30 border-b border-line bg-paper/92 backdrop-blur-sm">
        <div className="mx-auto flex h-bar max-w-shell items-center justify-between gap-4 px-gutter">
          <Link
            to="/"
            className="inline-flex min-h-tap items-center rounded-small no-underline"
            aria-label={strings.app.homeLabel}
          >
            <BrandMark />
          </Link>
          <NavLinks variant="top" current={current} />
          <RegionPill onOpen={() => setRegionOpen(true)} />
        </div>
      </header>

      <main
        id="main"
        className="w-full px-gutter pt-8 pb-12 focus:outline-none md:pt-12"
        tabIndex={-1}
      >
        {children}
      </main>

      <footer className="px-gutter pt-4 pb-[calc(var(--spacing-bar)+env(safe-area-inset-bottom)+1rem)] text-center text-xs text-ink-faint md:pb-6">
        <p>{strings.app.demoNotice}</p>
      </footer>

      <NavLinks variant="tabs" current={current} />
      <Toaster />
      <RegionSheet open={regionOpen} onClose={() => setRegionOpen(false)} />
    </div>
  );
}
