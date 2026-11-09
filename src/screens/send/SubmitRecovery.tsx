import type { RefCallback } from "react";
import { RefreshCw, ShieldCheck, WifiOff } from "lucide-react";
import { strings } from "../../content/strings";
import { useCountdown } from "../../hooks/useCountdown";
import { useOnline } from "../../hooks/useOnline";
import type { Submission, SubmitState } from "../../hooks/useSubmitTransfer";
import { Button } from "../../components/Button";
import { ScreenActions } from "../../components/Layout";

const PROGRESS = "flex flex-col gap-2 rounded-control bg-surface-sunken p-4 text-sm font-bold";
const BAR = "h-1 overflow-hidden rounded-pill bg-line";
const FILL = "block h-full origin-left rounded-[inherit] bg-accent";

const t = strings.recovery;

function Progress({ state, online }: { state: SubmitState; online: boolean }) {
  const retryAt = state.phase === "waiting" ? state.retryAt : null;
  const delay = state.phase === "waiting" ? state.delay : undefined;
  const seconds = useCountdown(retryAt);

  if (!online) {
    return (
      <div className={PROGRESS}>
        <p>{t.offline}</p>
      </div>
    );
  }
  if (state.phase === "sending") {
    return (
      <div className={PROGRESS}>
        <p>{t.checkingNow}</p>
        <div className={BAR} aria-hidden="true">
          <span className={`${FILL} w-2/5 animate-busy`} />
        </div>
      </div>
    );
  }
  return (
    <div className={PROGRESS}>
      <p>{t.checkingIn(seconds)}</p>
      <div className={BAR} aria-hidden="true">
        <span
          key={retryAt}
          className={`${FILL} animate-countdown`}
          style={{ animationDuration: `${delay}ms` }}
        />
      </div>
    </div>
  );
}

interface SubmitRecoveryProps {
  submission: Submission;
  summary: string;
  headingRef: RefCallback<HTMLHeadingElement>;
}

// Its own screen, because this is the most anxious moment: what we're doing, that it's safe, a way to act
export function SubmitRecovery({ submission, summary, headingRef }: SubmitRecoveryProps) {
  const online = useOnline();
  const stalled = submission.phase === "stalled";
  const Icon = online ? ShieldCheck : WifiOff;

  return (
    <div className="flex flex-col gap-4" role="alert">
      <span
        className="grid size-14 place-items-center rounded-full bg-warning-soft text-warning-text"
        aria-hidden="true"
      >
        <Icon size={28} />
      </span>
      <h1 className="text-title-md" ref={headingRef} tabIndex={-1}>
        {stalled ? t.stalledTitle : t.title}
      </h1>
      <p className="text-lg">{stalled ? t.stalledBody : t.body}</p>

      {!stalled && <Progress state={submission} online={online} />}

      <p className="text-sm text-ink-soft tabular-nums">{summary}</p>

      <ScreenActions>
        <Button
          size="lg"
          block
          icon={RefreshCw}
          loading={submission.phase === "sending"}
          onClick={submission.retryNow}
        >
          {strings.common.tryAgain}
        </Button>
        {stalled && (
          <Button variant="secondary" size="lg" block to="/activity">
            {t.viewActivity}
          </Button>
        )}
      </ScreenActions>
    </div>
  );
}
