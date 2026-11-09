import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { copyText } from "../lib/clipboard";
import { strings } from "../content/strings";
import { Button } from "./Button";

const RESET_AFTER_MS = 2_000;

interface CopyButtonProps {
  text: string;
  what?: string;
  copiedMessage?: string;
}

// `what` completes the accessible name ("Copy reference") while the visible label stays short
export function CopyButton({ text, what, copiedMessage = strings.common.copied }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), RESET_AFTER_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    try {
      await copyText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <Button variant="ghost" icon={copied ? Check : Copy} onClick={() => void handleCopy()}>
        {copied ? strings.common.copied : strings.common.copy}
        {what && <span className="sr-only"> {what}</span>}
      </Button>
      <span className="sr-only" aria-live="polite">
        {copied ? copiedMessage : ""}
      </span>
    </>
  );
}
