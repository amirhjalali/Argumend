import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { topics } from "@/data/topics";
import { argumentTopicIds } from "@/lib/argument/topicIds";
import { legacyTopicPage } from "@/lib/topicPage/legacy";
import { uncheckedSourceMapIds } from "@/lib/topicPage/uncheckedSources";
import { TopicHeader } from "./TopicPage";

const disclosure = "Sources on this map have not been re-checked.";

it("lists exactly the 31 maps named in the review plan and each exists", () => {
  expect([...uncheckedSourceMapIds].sort()).toEqual([
    "alternatives-to-democracy",
    "animal-consciousness-rights",
    "artificial-reproduction-ethics",
    "carbon-capture-viability",
    "consciousness-hard-problem",
    "daylight-saving-time-abolition",
    "de-extinction-species",
    "degrowth-economics",
    "effective-altruism",
    "free-will",
    "gain-of-function-research-ban",
    "global-water-crisis",
    "homeschooling-effectiveness",
    "hydrogen-economy-viability",
    "jones-act",
    "lab-diamonds-ethics",
    "lab-grown-meat-adoption",
    "longevity-science",
    "mandatory-voting",
    "meaning-without-religion",
    "meritocracy-myth",
    "net-neutrality",
    "nuclear-proliferation-new-arms-race",
    "return-to-office-productivity",
    "right-to-repair",
    "simulation-hypothesis",
    "space-colonization-feasibility",
    "space-exploration-value",
    "standardized-testing-debate",
    "surveillance-public-safety",
    "vertical-farming-viability",
  ]);
  expect(topics.filter(({ id }) => uncheckedSourceMapIds.has(id))).toHaveLength(31);
});

it.each(["free-will", "effective-altruism", "global-water-crisis", "net-neutrality", "right-to-repair"])(
  "shows one disclosure and no reviewed date on %s",
  (id) => {
    const topic = topics.find((candidate) => candidate.id === id);
    expect(topic).toBeDefined();
    const { page } = legacyTopicPage(topic!);
    const html = renderToStaticMarkup(<TopicHeader page={page} />);
    expect(html.split(disclosure)).toHaveLength(2);
    expect(html).not.toContain("<time");
  },
);

it("omits the disclosure on an audited map and the four-position flagships", () => {
  const audited = topics.find((topic) => topic.id === "ai-therapy-chatbots");
  expect(audited).toBeDefined();
  const { page } = legacyTopicPage(audited!);
  const html = renderToStaticMarkup(<TopicHeader page={page} />);
  expect(html).toContain("<time");
  expect(html).not.toContain(disclosure);

  for (const id of argumentTopicIds) {
    const flagship = { ...page, id, kind: "flagship" as const, reviewedOn: undefined };
    expect(renderToStaticMarkup(<TopicHeader page={flagship} />)).not.toContain(disclosure);
  }
});
