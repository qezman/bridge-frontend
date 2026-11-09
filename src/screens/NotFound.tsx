import { SearchX } from "lucide-react";
import { strings } from "../content/strings";
import { useScreen } from "../hooks/useScreen";
import { Button } from "../components/Button";
import { StateView } from "../components/StateView";
import { Screen } from "../components/Layout";

export function NotFound() {
  const headingRef = useScreen(strings.notFound.title);
  return (
    <Screen>
      <StateView
        icon={SearchX}
        title={strings.notFound.title}
        headingRef={headingRef}
        actions={<Button to="/">{strings.notFound.action}</Button>}
      >
        {strings.notFound.body}
      </StateView>
    </Screen>
  );
}
