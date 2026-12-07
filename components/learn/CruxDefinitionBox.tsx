import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CruxDefinition } from "@/lib/cruxPages";

/**
 * A one-line definition set above the fold on the crux pages, so a reader
 * arriving from search sees the answer before the essay. On the blog posts it
 * also links to the crux-test guide.
 */
export function CruxDefinitionBox({ term, definition, guideLink }: CruxDefinition) {
  return (
    <aside
      aria-label="Definition"
      data-testid="crux-definition"
      className="surface-card mb-10 border-l-2 border-l-accent-text px-5 py-4 sm:px-6"
    >
      <p className="label-caps">Definition</p>
      <p className="mt-1.5 font-serif text-lg leading-snug text-primary">
        <dfn className="font-semibold not-italic">{term}</dfn>: {definition}
      </p>
      {guideLink ? (
        <Link
          href={guideLink.href}
          className="group mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-sm font-sans text-sm font-medium text-accent-text underline decoration-divider underline-offset-2 transition-colors hover:decoration-current focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          {guideLink.label}
          <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      ) : null}
    </aside>
  );
}
