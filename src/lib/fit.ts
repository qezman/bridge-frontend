import type { CSSProperties } from "react";

// Glyph widths of Archivo SemiExpanded tabular figures, in ems
const DIGIT_EM = 0.679;
const SEPARATOR_EM = 0.317;
const TRACKING_EM = -0.02;
const SAFETY_EM = 0.15;

export function numberWidthEm(text: string) {
  let ems = SAFETY_EM;
  for (const char of text) {
    ems += (/\d/.test(char) ? DIGIT_EM : SEPARATOR_EM) + TRACKING_EM;
  }
  return ems;
}

// Sets --fit-ems so CSS can shrink big amounts to fit their row
export const fitStyle = (text: string) =>
  ({ "--fit-ems": numberWidthEm(text || "0.00").toFixed(3) }) as CSSProperties;
