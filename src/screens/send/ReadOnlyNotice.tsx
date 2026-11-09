import { useStore } from "../../lib/store";
import { isSendingPaused, serviceStore } from "../../state/service-status";
import { strings } from "../../content/strings";
import { Notice } from "../../components/Notice";

export const READ_ONLY_NOTICE_ID = "read-only-notice";

// Shown on every send step, so nobody fills in a whole form only to be blocked at the end
export function ReadOnlyNotice() {
  const paused = useStore(serviceStore, isSendingPaused);
  if (!paused) return null;
  return (
    <Notice tone="warning" id={READ_ONLY_NOTICE_ID} role="status" title={strings.readOnly.title}>
      {strings.readOnly.body}
    </Notice>
  );
}
