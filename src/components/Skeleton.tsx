import type { ReactNode } from "react";
import { strings } from "../content/strings";
import { cx } from "../lib/cx";

type Shape = "block" | "round" | "pill";

const SHAPES: Record<Shape, string | undefined> = {
  block: undefined,
  round: "rounded-full",
  pill: "rounded-pill",
};

interface SkeletonProps {
  width?: string;
  height?: string;
  shape?: Shape;
}

// Placeholder shaped like the coming content, so the screen doesn't jump when it arrives
export function Skeleton({ width = "100%", height = "1em", shape = "block" }: SkeletonProps) {
  return (
    <span className={cx("skeleton", SHAPES[shape])} style={{ width, height }} aria-hidden="true" />
  );
}

interface SkeletonGroupProps {
  label?: string;
  className?: string;
  children: ReactNode;
}

export function SkeletonGroup({
  label = strings.common.loading,
  className,
  children,
}: SkeletonGroupProps) {
  return (
    <div className={className} aria-busy="true">
      <span className="sr-only" role="status">
        {label}
      </span>
      {children}
    </div>
  );
}
