import { useCallback, useEffect, useRef } from "react";
import { strings } from "../content/strings";

let hasNavigated = false;

// Sets the title and, after client navigation, scrolls up and focuses the returned <h1> ref
export function useScreen(title: string) {
  const pendingFocus = useRef(hasNavigated);

  useEffect(() => {
    if (pendingFocus.current) window.scrollTo(0, 0);
    hasNavigated = true;
  }, []);

  useEffect(() => {
    document.title = title ? `${title} | ${strings.app.titleSuffix}` : strings.app.titleSuffix;
  }, [title]);

  return useCallback((node: HTMLHeadingElement | null) => {
    if (node && pendingFocus.current) {
      pendingFocus.current = false;
      node.focus({ preventScroll: true });
    }
  }, []);
}
