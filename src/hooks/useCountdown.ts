import { useEffect, useState } from "react";

const secondsUntil = (deadline: number | null) =>
  deadline ? Math.max(0, Math.ceil((deadline - Date.now()) / 1000)) : 0;

// Whole seconds left until `deadline` (a timestamp)
export function useCountdown(deadline: number | null) {
  const [seconds, setSeconds] = useState(() => secondsUntil(deadline));

  useEffect(() => {
    setSeconds(secondsUntil(deadline));
    if (!deadline) return undefined;
    const id = setInterval(() => setSeconds(secondsUntil(deadline)), 250);
    return () => clearInterval(id);
  }, [deadline]);

  return seconds;
}
