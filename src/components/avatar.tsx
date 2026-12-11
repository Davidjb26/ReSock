"use client";

import { useState } from "react";
import { cn, initials } from "@/lib/utils";

export function Avatar({
  src,
  name,
  className,
}: {
  src?: string | null;
  name: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <span
      className={cn(
        "relative inline-grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-emerald-100 text-[11px] font-bold text-emerald-900 ring-1 ring-black/5",
        className,
      )}
      aria-hidden="true"
    >
      {initials(name)}
      {src && !failed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
}
