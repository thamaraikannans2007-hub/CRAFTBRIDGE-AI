import type { HTMLAttributes } from "react";

export function MaterialIcon({ className = "", children, ...props }: HTMLAttributes<HTMLSpanElement>) {
  const iconClassName = className
    .split(/\s+/)
    .filter((classNameToken) => classNameToken && classNameToken !== "material-symbols-outlined")
    .join(" ");

  return (
    <span className={`material-symbols-outlined ${iconClassName}`.trim()} aria-hidden="true" {...props}>
      {children}
    </span>
  );
}
