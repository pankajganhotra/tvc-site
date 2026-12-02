import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

// shadcn/ui Card, mapped to the TVC tokens (glass surface, --radius-card).
export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("glass flex flex-col rounded-[var(--radius-card)] text-ink", className)} {...props} />;
}
export function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex flex-col gap-2 p-5 pb-0", className)} {...props} />;
}
export function CardContent({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex flex-1 flex-col gap-3 p-5", className)} {...props} />;
}
export function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex flex-wrap items-center justify-between gap-3 p-5 pt-0", className)} {...props} />;
}
