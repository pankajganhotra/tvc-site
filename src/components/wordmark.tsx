import Link from "next/link";

/** TVC wordmark: the short name with the accent dot, and the studio handle. */
export function Wordmark() {
  return (
    <Link href="/" className="font-display text-lead leading-none font-medium tracking-[-0.03em]" aria-label="TVC — thevibecoder.co.in, home" title="TVC — thevibecoder.co.in">
      tvc<span className="text-accent-text">.</span>
      <span className="ml-2 hidden font-normal text-muted min-[420px]:inline">/ thevibecoder</span>
    </Link>
  );
}
