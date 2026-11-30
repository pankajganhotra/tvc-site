"use client";

import { useEffect, useState } from "react";

type Heading = { id: string; text: string };

/**
 * Table of contents built from the h2s inside `[data-policy-body]`. Sticky sidebar at >= 1024px,
 * a <details> on mobile. Headings get slug ids on mount so the links work.
 */
export function PolicyToc() {
  const [headings, setHeadings] = useState<Heading[]>([]);

  useEffect(() => {
    const used = new Set<string>();
    const found = [...document.querySelectorAll<HTMLHeadingElement>("[data-policy-body] h2")].map((h, i) => {
      const text = h.textContent?.trim() ?? "";
      let id = h.id || text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `section-${i + 1}`;
      while (used.has(id)) id = `${id}-${i}`;
      used.add(id);
      h.id = id;
      return { id, text };
    });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- DOM headings only exist after mount
    setHeadings(found);
  }, []);

  if (headings.length < 2) return null;

  const list = (
    <ol className="flex flex-col gap-1 text-small">
      {headings.map((h) => (
        <li key={h.id}>
          <a href={`#${h.id}`} className="block py-2 text-muted hover:text-ink">
            {h.text}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <nav aria-label="On this page" className="policy-toc">
      <details className="lg:hidden">
        <summary className="cursor-pointer py-3 text-small text-ink">On this page</summary>
        {list}
      </details>
      <div className="hidden lg:block">
        <p className="mb-2 text-small text-faint">On this page</p>
        {list}
      </div>
    </nav>
  );
}
