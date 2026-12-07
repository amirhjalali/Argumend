import { describe, it, expect } from "vitest";
import { topics } from "./topics";
import { topicSummaries } from "./topicIndex";
import { TopicSchema } from "@/lib/schemas/topic";
import { topicVerdictSensitivity, VERDICT_ROBUSTNESS } from "@/lib/verdictSensitivity";
import { validateSourceUrl } from "@/scripts/source-url-health";

describe("topics data integrity", () => {
  it("has at least one topic", () => {
    expect(topics.length).toBeGreaterThan(0);
  });

  it("all topics have unique IDs", () => {
    const ids = topics.map((t) => t.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });

  it("all topics have valid confidence scores (0-100)", () => {
    topics.forEach((topic) => {
      expect(topic.confidence_score).toBeGreaterThanOrEqual(0);
      expect(topic.confidence_score).toBeLessThanOrEqual(100);
    });
  });

  it("all topics have valid balance and weight (0-100) and a verdict", () => {
    topics.forEach((topic) => {
      expect(topic.balance).toBeGreaterThanOrEqual(0);
      expect(topic.balance).toBeLessThanOrEqual(100);
      expect(topic.weight).toBeGreaterThanOrEqual(0);
      expect(topic.weight).toBeLessThanOrEqual(100);
      expect(topic.confidence_score).toBe(topic.balance);
      expect(["settled", "contested", "moderate", "open"]).toContain(topic.verdict.quadrant);
    });
  });

  it("all topics have at least one pillar", () => {
    topics.forEach((topic) => {
      expect(topic.pillars.length).toBeGreaterThan(0);
    });
  });

  it("all pillars have unique IDs within their topic", () => {
    topics.forEach((topic) => {
      const pillarIds = topic.pillars.map((p) => p.id);
      const uniquePillarIds = new Set(pillarIds);
      expect(uniquePillarIds.size).toBe(pillarIds.length);
    });
  });

  it("all pillars have a crux", () => {
    topics.forEach((topic) => {
      topic.pillars.forEach((pillar) => {
        expect(pillar.crux).toBeDefined();
        expect(pillar.crux.title).toBeTruthy();
        expect(pillar.crux.methodology).toBeTruthy();
      });
    });
  });

  it("all topics pass Zod validation", () => {
    topics.forEach((topic) => {
      const result = TopicSchema.safeParse(topic);
      if (!result.success) {
        console.error(`Topic "${topic.id}" failed validation:`, result.error);
      }
      expect(result.success).toBe(true);
    });
  });

  it("topics have valid status values", () => {
    const validStatuses = ["settled", "contested", "highly_speculative"];
    topics.forEach((topic) => {
      expect(validStatuses).toContain(topic.status);
    });
  });

  it("evidence items have valid side values", () => {
    topics.forEach((topic) => {
      topic.pillars.forEach((pillar) => {
        if (pillar.evidence) {
          pillar.evidence.forEach((ev) => {
            expect(["for", "against"]).toContain(ev.side);
          });
        }
      });
    });
  });

  it("evidence weight values are within 0-10 range", () => {
    topics.forEach((topic) => {
      topic.pillars.forEach((pillar) => {
        if (pillar.evidence) {
          pillar.evidence.forEach((ev) => {
            const weights = [
              ev.weight.sourceReliability,
              ev.weight.independence,
              ev.weight.replicability,
              ev.weight.directness,
            ];
            weights.forEach((w) => {
              expect(w).toBeGreaterThanOrEqual(0);
              expect(w).toBeLessThanOrEqual(10);
            });
          });
        }
      });
    });
  });

  // Citation-coverage ratchet (Citation Moat sprint, 2026-06-16).
  // The sprint web-verified primary-source URLs onto evidence items, lifting
  // overall coverage from 56% to 98%. This test locks that in: if a future
  // change strips sourceUrls (or adds unsourced evidence) and drops overall
  // coverage below the ratchet, CI fails. Mirrors scripts/citation-coverage.ts.
  const CITATION_URL_RE = /^https?:\/\/\S+\.\S+/;
  const COVERAGE_RATCHET = 0.98;

  it(`maintains >=${COVERAGE_RATCHET * 100}% evidence citation coverage (ratchet)`, () => {
    const evidence = topics.flatMap((t) => t.pillars.flatMap((p) => p.evidence ?? []));
    const withUrl = evidence.filter(
      (e) => typeof e.sourceUrl === "string" && CITATION_URL_RE.test(e.sourceUrl),
    ).length;
    const coverage = evidence.length === 0 ? 0 : withUrl / evidence.length;
    expect(
      coverage,
      `Citation coverage ${(coverage * 100).toFixed(1)}% (${withUrl}/${evidence.length}) ` +
        `fell below the ${COVERAGE_RATCHET * 100}% ratchet. Backfill sourceUrls on new/edited evidence.`,
    ).toBeGreaterThanOrEqual(COVERAGE_RATCHET);
  });

  it("uses valid, non-placeholder HTTP(S) URLs for every linked citation", () => {
    const evidence = topics.flatMap((topic) =>
      topic.pillars.flatMap((pillar) => pillar.evidence ?? []),
    );

    for (const item of evidence) {
      const urls = [
        ...(item.sourceUrl === undefined ? [] : [item.sourceUrl]),
        ...(item.additionalSources ?? []).map(({ url }) => url),
      ];
      for (const url of urls) {
        expect(
          validateSourceUrl(url),
          `${item.id} has an invalid or placeholder citation URL: ${url}`,
        ).toMatchObject({ valid: true });
      }
    }
  });

  it("labels unsourced synthesis explicitly and caps its evidence strength", () => {
    const unlinkedEvidence = topics.flatMap((topic) =>
      topic.pillars.flatMap((pillar) =>
        (pillar.evidence ?? [])
          .filter((item) => !item.sourceUrl)
          .map((item) => ({ topicId: topic.id, item })),
      ),
    );

    expect(unlinkedEvidence.length).toBeLessThanOrEqual(16);
    for (const { topicId, item } of unlinkedEvidence) {
      const label = `${topicId} :: ${item.id}`;
      expect(item.source, `${label} must disclose that it is synthesis`).toMatch(
        // A colon since the em dashes came out; the three study maps keep theirs.
        /^Synthesis \/ inference(?::| \u2014)/,
      );
      expect(item.weight.sourceReliability, `${label} source reliability`).toBeLessThanOrEqual(5);
      expect(item.weight.replicability, `${label} replicability`).toBeLessThanOrEqual(5);
      expect(item.weight.directness, `${label} directness`).toBeLessThanOrEqual(6);
    }
  });

});

describe("specific topics", () => {
  it("keeps the Jones Act evidence fully source-linked", () => {
    const jonesAct = topics.find((t) => t.id === "jones-act");
    const evidence = jonesAct?.pillars.flatMap((pillar) => pillar.evidence ?? []) ?? [];

    expect(evidence.length).toBeGreaterThan(0);
    expect(evidence.every((item) => item.source && item.sourceUrl)).toBe(true);
  });

  it("keeps Cost Disease evidence citation coverage above 80%", () => {
    const costDisease = topics.find((t) => t.id === "scott-cost-disease");
    const evidence = costDisease?.pillars.flatMap((pillar) => pillar.evidence ?? []) ?? [];
    const sourceLinked = evidence.filter((item) => item.source && item.sourceUrl);

    expect(evidence.length).toBeGreaterThan(0);
    expect(sourceLinked.length / evidence.length).toBeGreaterThanOrEqual(0.8);
  });

  it("moon-landing topic exists and is settled", () => {
    const moonLanding = topics.find((t) => t.id === "moon-landing");
    expect(moonLanding).toBeDefined();
    expect(moonLanding?.status).toBe("settled");
    expect(moonLanding?.balance).toBeGreaterThanOrEqual(70);
    expect(moonLanding?.weight).toBeGreaterThanOrEqual(80);
  });

  it("simulation-hypothesis topic exists", () => {
    const simHypothesis = topics.find((t) => t.id === "simulation-hypothesis");
    expect(simHypothesis).toBeDefined();
  });

  it("ai-risk topic exists", () => {
    const aiRisk = topics.find((t) => t.id === "ai-risk");
    expect(aiRisk).toBeDefined();
  });
});

describe("weight calibration anchors (spec §2.2)", () => {
  const moonLanding = topics.find((t) => t.id === "moon-landing");

  it("moon-landing (settled) has high weight", () => {
    expect(moonLanding?.weight).toBeGreaterThan(80);
  });

  // Until 2026-11-02 the map read 6 for + 2 against, balance 76, and kept
  // "settled" only on the authored `status: "settled"` pin (fragile, one flip
  // from changing; docs/reviews/2026-09-21-verdict-robustness.md). One of the
  // two "against" cards was mislabelled: "Apollo dosimeters recorded
  // non-lethal radiation doses" was rewritten from a skeptic card in b6939eb
  // and kept its old side, though it points to yes. Labelled by what it
  // shows, the map is 7 for + 1 against (the telescope limit both sides
  // accept), balance 88, and earns "settled" on its evidence without the pin.
  // That left the skeptic side with no card of its own, so neither crux could
  // show a card from each side. Since 2026-11-03 each crux carries the
  // strongest real skeptic point (the 1962 bare-surface laser echoes, the
  // 2014 Orion belt quote), weighed low, and a matching independent yes card
  // (the Lunokhod 1 reflector found in 2010, the Artemis I belt dosimetry):
  // 9 for + 3 against, balance 80, still settled without the pin.
  it("moon-landing earns settled on its evidence once the dosimeter card is on its own side", () => {
    expect(moonLanding?.status).toBe("settled");
    expect(moonLanding?.verdict.quadrant).toBe("settled");
    expect(moonLanding?.verdict.pinnedByStatus).toBeUndefined();
    expect(moonLanding?.verdict.fragile).toBeUndefined();
    expect(topicVerdictSensitivity(moonLanding!).flipsToChange).toBe(2);
  });

  it("climate-change earns settled without the pin", () => {
    const climate = topics.find((t) => t.id === "climate-change");
    expect(climate?.status).toBe("settled");
    expect(climate?.verdict.quadrant).toBe("settled");
    expect(climate?.verdict.pinnedByStatus).toBeUndefined();
    expect(climate?.verdict.fragile).toBeUndefined();
    expect(topicVerdictSensitivity(climate!).flipsToChange).toBe(2);
  });

  it("moloch is well-mapped and its evidence still divided — never 'insufficient'", () => {
    const moloch = topics.find((t) => t.id === "moloch");
    expect(moloch).toBeDefined();
    expect(moloch!.weight).toBeGreaterThanOrEqual(60);
    expect(moloch!.verdict.quadrant).toBe("contested");
    expect(moloch!.verdict.label).toBe("Well-mapped, evidence still divided");
  });

  it("a fragile verdict is either demoted or pinned, never quietly settled", () => {
    for (const topic of topics) {
      if (!topic.verdict.fragile) continue;
      if (topic.verdict.pinnedByStatus) {
        // Pinned: keeps the word, but only on an editor's authored assertion.
        expect(topic.verdict.quadrant, `${topic.id} is pinned`).toBe("settled");
        expect(topic.status, `${topic.id} is pinned`).toBe("settled");
      } else {
        expect(topic.verdict.quadrant, `${topic.id} is fragile`).toBe("moderate");
        expect(topic.verdict.label, `${topic.id} is fragile`).not.toMatch(/settled/i);
      }
    }
  });

  it("a pin is always declared fragile — it never hides the measurement", () => {
    for (const topic of topics.filter((t) => t.verdict.pinnedByStatus)) {
      expect(topic.verdict.fragile, `${topic.id} is pinned`).toBe(true);
    }
  });

  it("every unpinned settled verdict survives any single evidence relabel", () => {
    const earned = topics.filter(
      (t) => t.verdict.quadrant === "settled" && !t.verdict.pinnedByStatus
    );
    expect(earned.length).toBeGreaterThan(0);
    for (const topic of earned) {
      const sensitivity = topicVerdictSensitivity(topic);
      expect(sensitivity.cardCount, `${topic.id} card count`).toBeGreaterThanOrEqual(
        VERDICT_ROBUSTNESS.MIN_CARDS
      );
      expect(sensitivity.flipsToChange, `${topic.id} flipsToChange`).not.toBe(1);
      expect(topic.verdict.fragile, `${topic.id} earned settled`).toBeUndefined();
    }
  });

  it("topicSummaries.json carries the verdicts the topics actually compute", () => {
    // The OG route and every list page read the summaries, not the topics. A
    // stale file publishes a verdict the map no longer supports.
    // Fix: bun --bun tsx scripts/regen-summaries.ts
    const summaryById = new Map(topicSummaries.map((s) => [s.id, s] as const));
    for (const topic of topics) {
      expect(summaryById.get(topic.id)?.verdict, `${topic.id} summary verdict`).toEqual(
        topic.verdict
      );
    }
  });

  it("the corpus weight distribution is legible (not clustered)", () => {
    // Thresholds re-baselined 2026-07-28 when the corpus grew from ~113 to 156
    // topics (merge of the two-axis-confidence branch with ~30 independently
    // added, well-evidenced topic maps). Every topic in the enlarged corpus
    // has enough evidence to clear the old "genuinely thin" floor, so the
    // spread is narrower than the original spec target — that's real
    // corpus composition, not a formula regression. See merge-report.md.
    const weights = topics.map((t) => t.weight);
    expect(Math.max(...weights) - Math.min(...weights)).toBeGreaterThan(30);
    expect(Math.min(...weights)).toBeLessThan(55);
  });
});
