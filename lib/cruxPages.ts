/**
 * The three pages people find when they search for "crux test", "what is a
 * crux" or "finding the crux of an argument": the crux-test guide and two
 * blog posts. Each opens with a one-line definition box, and both posts point
 * readers to the guide.
 *
 * Plain data so the guide and blog templates (and their tests) share one
 * source for the wording.
 */

export const CRUX_TEST_GUIDE_ID = "crux-test";
export const CRUX_TEST_HREF = `/guides/${CRUX_TEST_GUIDE_ID}`;

export interface CruxDefinition {
  /** The term being defined, set in bold at the start of the line. */
  readonly term: string;
  /** The rest of the one-line definition, after the term. */
  readonly definition: string;
  /** Present on the blog posts: the link to the crux-test guide. */
  readonly guideLink?: { readonly href: string; readonly label: string };
}

const CRUX: Omit<CruxDefinition, "guideLink"> = {
  term: "Crux",
  definition: "the question a fight turns on, and what would settle it.",
};

const GUIDE_LINK = { href: CRUX_TEST_HREF, label: "Find yours with the crux test guide" } as const;

const guideDefinitions: Readonly<Record<string, CruxDefinition>> = {
  [CRUX_TEST_GUIDE_ID]: {
    term: "The crux test",
    definition: "name the one answer that would change your mind. The question it answers is the crux.",
  },
};

const blogDefinitions: Readonly<Record<string, CruxDefinition>> = {
  "what-is-a-crux-and-why-it-matters": { ...CRUX, guideLink: GUIDE_LINK },
  "finding-the-crux-of-debates": { ...CRUX, guideLink: GUIDE_LINK },
};

/** The definition box for a guide, if it is a crux page. */
export function cruxDefinitionForGuide(id: string): CruxDefinition | undefined {
  return guideDefinitions[id];
}

/** The definition box for a blog post, if it is a crux page. */
export function cruxDefinitionForPost(slug: string): CruxDefinition | undefined {
  return blogDefinitions[slug];
}

/** Slugs of the blog posts that carry the crux definition box. */
export const CRUX_POST_SLUGS: readonly string[] = Object.keys(blogDefinitions);
