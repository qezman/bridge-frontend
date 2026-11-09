import type { FocusEvent } from "react";

// Blur errors only show when focus moves to another field, so a submit button never jumps away
export const isMovingToField = (event: FocusEvent) =>
  event.relatedTarget?.matches("input, select, textarea") ?? false;
