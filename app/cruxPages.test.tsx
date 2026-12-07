import "@/test/setup-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, within } from "@testing-library/react";

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));
vi.mock("next/image", () => ({
  default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} />,
}));
vi.mock("@/components/AppShell", () => ({
  AppShell: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
vi.mock("@/components/JsonLd", () => ({ JsonLd: () => null }));
vi.mock("@/app/blog/[slug]/client", () => ({ ReadingProgressBar: () => null }));

import GuidePage, { generateMetadata as guideMetadata } from "@/app/guides/[id]/page";
import BlogArticlePage, { generateMetadata as blogMetadata } from "@/app/blog/[slug]/page";
import { getArticleBySlug } from "@/data/blog";
import { articleSummaries } from "@/data/blogIndex";
import { getGuideById } from "@/data/guides";
import { CRUX_POST_SLUGS, CRUX_TEST_HREF, cruxDefinitionForGuide, cruxDefinitionForPost } from "@/lib/cruxPages";
import { META_DESCRIPTION_MAX, TITLE_MAX, TITLE_SUFFIX } from "@/lib/seoText";

afterEach(cleanup);

const EM_DASH = "—";

const WHAT_IS = "what-is-a-crux-and-why-it-matters";
const FINDING = "finding-the-crux-of-debates";

async function renderGuide(id: string) {
  return render(await GuidePage({ params: Promise.resolve({ id }) }));
}

async function renderPost(slug: string) {
  return render(await BlogArticlePage({ params: Promise.resolve({ slug }) }));
}

describe("crux pages: search titles and descriptions", () => {
  it("titles the crux-test guide for people searching for the crux test", async () => {
    const meta = await guideMetadata({ params: Promise.resolve({ id: "crux-test" }) });
    expect(meta.title).toBe("The crux test: how to find the crux of an argument");
    expect(meta.openGraph?.title).toBe(meta.title);
    expect(String(meta.title).length + TITLE_SUFFIX.length).toBeLessThanOrEqual(TITLE_MAX);
    expect(meta.description).toBe(getGuideById("crux-test")?.description);
    expect(meta.description).toMatch(/^A crux is the question a fight turns on, and what would settle it\./);
  });

  it("keeps the default title on other guides", async () => {
    const meta = await guideMetadata({ params: Promise.resolve({ id: "triangulation" }) });
    expect(meta.title).toBe("Triangulation: Guide");
  });

  it.each([
    [WHAT_IS, "What Is a Crux? Definition and Examples", /^A crux is the question a fight turns on, and what would settle it\./],
    [FINDING, "Finding the Crux of an Argument: A Step-by-Step Method", /^A crux is the question a fight turns on, and what would settle it\./],
  ])("titles %s plainly and fits it in a search result", async (slug, title, description) => {
    const meta = await blogMetadata({ params: Promise.resolve({ slug }) });
    expect(meta.title).toBe(title);
    expect(title.length + TITLE_SUFFIX.length).toBeLessThanOrEqual(TITLE_MAX);
    expect(meta.description).toMatch(description);
    // The whole description fits, so the search snippet is never cut.
    expect(meta.description).toBe(getArticleBySlug(slug)?.description);

    const summary = articleSummaries.find((s) => s.slug === slug);
    expect(summary?.title).toBe(title);
    expect(summary?.description).toBe(meta.description);
  });

  it("uses no em dashes and stays inside the description budget", () => {
    const copy = [
      getGuideById("crux-test")!.seoTitle!,
      getGuideById("crux-test")!.description,
      ...CRUX_POST_SLUGS.flatMap((slug) => [getArticleBySlug(slug)!.title, getArticleBySlug(slug)!.description]),
    ];
    for (const text of copy) expect(text).not.toContain(EM_DASH);
    expect(getGuideById("crux-test")!.description.length).toBeLessThanOrEqual(META_DESCRIPTION_MAX);
    for (const slug of CRUX_POST_SLUGS) {
      expect(getArticleBySlug(slug)!.description.length).toBeLessThanOrEqual(META_DESCRIPTION_MAX);
    }
  });
});

describe("crux pages: one-line definition box", () => {
  it("covers exactly the two crux posts", () => {
    expect([...CRUX_POST_SLUGS].sort()).toEqual([FINDING, WHAT_IS].sort());
    expect(cruxDefinitionForGuide("triangulation")).toBeUndefined();
    expect(cruxDefinitionForPost("some-other-post")).toBeUndefined();
  });

  it("opens /guides/crux-test with the crux test defined, above the hero and body", async () => {
    const view = await renderGuide("crux-test");
    const box = view.getByRole("complementary", { name: "Definition" });
    expect(box.textContent).toContain("The crux test: name the one answer that would change your mind.");
    expect(box.querySelector("dfn")?.textContent).toBe("The crux test");
    expect(box.textContent).not.toContain(EM_DASH);

    // Document order: before the hero image and the first section heading.
    const hero = view.getAllByRole("img")[0];
    const firstH2 = view.getAllByRole("heading", { level: 2 })[0];
    expect(box.compareDocumentPosition(hero) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(box.compareDocumentPosition(firstH2) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("does not add the box to other guides", async () => {
    const view = await renderGuide("triangulation");
    expect(view.queryByTestId("crux-definition")).toBeNull();
  });

  it.each([WHAT_IS, FINDING])("opens %s with a crux definition and a 44px link to the guide", async (slug) => {
    const view = await renderPost(slug);
    const box = view.getByRole("complementary", { name: "Definition" });
    expect(box.textContent).toContain(
      "Crux: the question a fight turns on, and what would settle it.",
    );
    expect(box.textContent).not.toContain(EM_DASH);

    const link = within(box).getByRole("link", { name: /crux test guide/i });
    expect(link.getAttribute("href")).toBe(CRUX_TEST_HREF);
    expect(link.className).toContain("min-h-11");
    expect(link.className).toContain("text-accent-text");

    const firstH2 = view.getAllByRole("heading", { level: 2 })[0];
    expect(box.compareDocumentPosition(firstH2) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("does not add the box to other posts", async () => {
    const other = articleSummaries.find((s) => !CRUX_POST_SLUGS.includes(s.slug))!;
    const view = await renderPost(other.slug);
    expect(view.queryByTestId("crux-definition")).toBeNull();
  });
});

describe("crux posts point readers to /guides/crux-test", () => {
  it.each([WHAT_IS, FINDING])("%s links the guide in its opening section", async (slug) => {
    const content = getArticleBySlug(slug)!.content;
    expect(content).toContain(`[crux test guide](${CRUX_TEST_HREF})`);
    // In the intro: before the post's second H2.
    const secondH2 = content.indexOf("\n## ", content.indexOf("## ") + 1);
    expect(content.indexOf(`(${CRUX_TEST_HREF})`)).toBeLessThan(secondH2);

    const view = await renderPost(slug);
    const body = view.container.querySelector(".prose-custom")!;
    const bodyLinks = [...body.querySelectorAll("a")].filter((a) => a.getAttribute("href") === CRUX_TEST_HREF);
    expect(bodyLinks.map((a) => a.textContent)).toContain("crux test guide");
  });
});
