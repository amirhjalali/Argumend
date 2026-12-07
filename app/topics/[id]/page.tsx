import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { topicSummaries, CATEGORY_LABELS } from "@/data/topicIndex";
import { loadTopicById } from "@/data/topicLoader";
import { absoluteMediaUrl, getGeneratedMedia } from "@/data/generatedMedia";
import { JsonLd } from "@/components/JsonLd";
import { AppShell } from "@/components/AppShell";
import { TopicAnalytics } from "@/components/analytics/TopicAnalytics";
import { ReadModeView } from "@/components/ReadModeView";
import { buildGenericOgUrl, buildTopicOgUrl } from "@/lib/og";
import {
  argumentTopicIds,
  loadArgumentTopic,
} from "@/lib/argument/draftTopics";
import { DebateView } from "@/components/argument/DebateView";
import { isPublicEntry } from "@/lib/argument/ledger";
import {
  ARGUMENT_TOPICS_FIRST_PUBLISHED,
  ARGUMENT_TOPICS_LAST_UPDATED,
  CONTENT_FIRST_PUBLISHED,
  CONTENT_LAST_UPDATED,
} from "@/lib/site";
import { mapDescription, mapDisplayTitle } from "@/lib/mapNaming";
import { getRelatedMaps } from "@/lib/relatedMaps";
import { buildTopicFaqPage } from "@/lib/topicPage/faqStructuredData";
import { fitMetaDescription, templatedTitle } from "@/lib/seoText";

// ---------------------------------------------------------------------------
// Static Generation
// ---------------------------------------------------------------------------

export function generateStaticParams() {
  return [
    ...topicSummaries.map((topic) => ({ id: topic.id })),
    ...argumentTopicIds.map((id) => ({ id })),
  ];
}

// ---------------------------------------------------------------------------
// Dynamic Metadata
// ---------------------------------------------------------------------------

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ view?: string | string[] }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;

  const argumentTopic = loadArgumentTopic(id);
  if (argumentTopic) {
    // The in-page illustration is intentionally text-free and 3:2. Social
    // previews need a branded, readable 1200×630 composition instead of
    // relying on platform-specific crops of that editorial artwork.
    const ogImage = buildGenericOgUrl({
      title: argumentTopic.meta.title,
      subtitle: argumentTopic.meta.tagline,
    });
    // The question alone; the layout's title template adds "| ARGUMEND".
    const pageTitle = argumentTopic.meta.title;
    const url = `https://argumend.org/topics/${argumentTopic.meta.id}`;
    const description = fitMetaDescription(argumentTopic.meta.tagline);
    return {
      title: templatedTitle(pageTitle),
      description,
      alternates: { canonical: url },
      openGraph: {
        type: "article",
        title: `${pageTitle} | ARGUMEND`,
        description,
        url,
        siteName: "ARGUMEND",
        images: [{ url: ogImage, width: 1200, height: 630, alt: argumentTopic.meta.title }],
      },
      twitter: {
        card: "summary_large_image",
        title: pageTitle,
        description,
        images: [ogImage],
      },
    };
  }

  const topic = topicSummaries.find((t) => t.id === id);

  if (!topic) {
    return { title: "Topic Not Found" };
  }

  // Crux-first, never the verdict: what the argument turns on and what both
  // sides already agree on is what the page leads with.
  const pageTitle = mapDisplayTitle(topic);
  const description = mapDescription(topic, topic.pillarCount);
  const categoryLabel = CATEGORY_LABELS[topic.category];
  const media = getGeneratedMedia("topic", topic.id);
  const socialImage = media?.hero
    ? absoluteMediaUrl(media.hero.src)
    : buildTopicOgUrl(topic.id);
  // The question the map answers when one is authored (what the h1 shows);
  // otherwise the short label.
  return {
    // The map's headline alone, as on the flagship maps: the /topics layout's
    // template adds "| ARGUMEND", like every other page title on the site,
    // unless the question is long enough that the suffix would push it past
    // what a search result shows (templatedTitle).
    title: templatedTitle(pageTitle),
    description,
    keywords: [
      topic.title,
      categoryLabel,
      "argument mapping",
      "evidence analysis",
      "steel man",
      "crux question",
      topic.status,
    ],
    alternates: {
      canonical: `https://argumend.org/topics/${topic.id}`,
    },
    openGraph: {
      type: "article",
      title: `${pageTitle} | ARGUMEND`,
      description,
      url: `https://argumend.org/topics/${topic.id}`,
      siteName: "ARGUMEND",
      images: [
        {
          url: socialImage,
          width: media?.hero.width ?? 1200,
          height: media?.hero.height ?? 630,
          alt: media?.hero.alt ?? pageTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description,
      images: [socialImage],
    },
  };
}

// ---------------------------------------------------------------------------
// Page Component: thin server wrapper, rendering done client-side
// ---------------------------------------------------------------------------

export default async function TopicPage({ params, searchParams }: PageProps) {
  const { id } = await params;

  // New-model (ArgumentGraph) topics render the progressive-disclosure
  // DebateView: no canvas bundle, no hydration for the core experience.
  const argumentTopic = loadArgumentTopic(id);
  if (argumentTopic) {
    // Nearest subject first, read from the maps' own words (lib/relatedMaps.ts).
    const related = await getRelatedMaps(argumentTopic.meta.id);
    // Re-establish the legacy path's AEO invariant: Article structured data
    // with the graph's evidence source URLs exposed as schema.org citations.
    const seenUrls = new Set<string>();
    const citations = argumentTopic.graph.nodes
      .filter(
        (n) => n.type === "evidence" && n.status !== "superseded" && n.source.url
      )
      .map((n) => (n.type === "evidence" ? n.source.url : undefined))
      .filter((url): url is string => {
        if (!url || seenUrls.has(url)) return false;
        seenUrls.add(url);
        return true;
      });

    return (
      <>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Article",
            headline: argumentTopic.meta.title,
            description: argumentTopic.meta.tagline,
            url: `https://argumend.org/topics/${argumentTopic.meta.id}`,
            datePublished: ARGUMENT_TOPICS_FIRST_PUBLISHED,
            dateModified: ARGUMENT_TOPICS_LAST_UPDATED,
            author: { "@type": "Organization", name: "ARGUMEND" },
            citation: citations,
          }}
        />
        {/* One shell and one template for every map (components/topic/TopicPage).
            DebateView stays a server component passed through as children. */}
        <AppShell layout="reading">
          <DebateView
            meta={argumentTopic.meta}
            graph={argumentTopic.graph}
            cruxes={argumentTopic.cruxes}
            // Drop review-queue entries, but keep superseded public ones: the
            // strip hides them itself and needs them to say what an entry corrects.
            ledger={argumentTopic.ledger.filter(isPublicEntry)}
            related={related}
          />
        </AppShell>
        <TopicAnalytics topicId={argumentTopic.meta.id} topicKind="flagship" />
      </>
    );
  }

  const topic = await loadTopicById(id);

  if (!topic) {
    notFound();
  }

  // Old "Map" links asked for the canvas. The diagram now lives inside the
  // site at /topics/[id]/map, logic map only.
  const view = (await searchParams)?.view;
  const requestedView = Array.isArray(view) ? view[0] : view;
  if (requestedView === "graph" || requestedView === "logic-map") {
    redirect(`/topics/${encodeURIComponent(topic.id)}/map`);
  }

  const categoryLabel = CATEGORY_LABELS[topic.category];
  const media = getGeneratedMedia("topic", topic.id);
  const socialImage = media?.hero
    ? absoluteMediaUrl(media.hero.src)
    : buildTopicOgUrl(topic.id);
  const related = await getRelatedMaps(topic.id);
  const faqPage = buildTopicFaqPage(topic.questions);

  // Honest dates: published constant, modified from topic.last_updated if present.
  const datePublished = CONTENT_FIRST_PUBLISHED;
  const dateModified = topic.last_updated ?? CONTENT_LAST_UPDATED;

  // Extractable primary-source citations for AI answer engines (AEO).
  // Surfaces the verified evidence URLs as schema.org `citation` so crawlers and
  // LLMs can reach the underlying sources, not just the confidence score.
  const URL_RE = /^https?:\/\/\S+\.\S+/;
  const seenCitationUrls = new Set<string>();
  const citations = topic.pillars
    .flatMap((p) => p.evidence ?? [])
    .flatMap((e) => [
      ...(e.sourceUrl ? [{ title: e.source ?? e.title, url: e.sourceUrl }] : []),
      ...(e.additionalSources ?? []),
    ])
    .filter(({ url }) => URL_RE.test(url) && !seenCitationUrls.has(url) && seenCitationUrls.add(url))
    .map(({ title, url }) => ({
      "@type": "CreativeWork" as const,
      name: title,
      url,
    }));

  return (
    <>
      {/* No ClaimReview: Argumend's confidence-spectrum verdicts aren't binary
          fact-checks and the brand isn't a registered fact-checker (Google
          restricts ClaimReview rich results). Article + FAQPage cover the page;
          the FAQPage questions are visible in the "Common questions" fold
          (ReadModeView), as Google requires. */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: mapDisplayTitle(topic),
          description: mapDescription(topic, topic.pillars.length),
          url: `https://argumend.org/topics/${topic.id}`,
          image: socialImage,
          articleSection: categoryLabel,
          inLanguage: "en-US",
          datePublished,
          dateModified,
          author: { "@type": "Organization", name: "ARGUMEND", url: "https://argumend.org" },
          publisher: { "@type": "Organization", name: "ARGUMEND", url: "https://argumend.org" },
          ...(citations.length ? { citation: citations } : {}),
        }}
      />
      {/* Only questions whose context says something besides the question
          itself; the answer is that context, cut before its closing question
          (lib/topicPage/faqStructuredData.ts). */}
      {faqPage ? <JsonLd data={faqPage} /> : null}
      {/* Server-rendered like the flagship maps: the same template, the same
          shell, and only the reflection and action buttons hydrate. */}
      <AppShell layout="reading">
        <ReadModeView topic={topic} related={related} />
      </AppShell>
      {/* Counts-only funnel events; renders nothing (docs/ANALYTICS.md). */}
      <TopicAnalytics topicId={topic.id} topicKind="legacy" />
    </>
  );
}
