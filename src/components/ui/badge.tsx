import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

// shadcn/ui Badge, outline variant, pill shaped.
export function Badge({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn("inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-small whitespace-nowrap", className)}
      {...props}
    />
  );
}
