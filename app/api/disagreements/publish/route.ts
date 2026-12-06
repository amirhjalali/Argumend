import { PayloadTooLargeError, payloadTooLarge, readJsonBody } from "@/lib/requestBody";
import { NextRequest, NextResponse } from "next/server";
import { createRequestId } from "@/lib/disagreement/errors";
import { handleDisagreementError } from "@/lib/disagreement/http";
import { isDisagreementPublishingEnabled } from "@/lib/disagreement/model";
import {
  createManageToken,
  createReportSlug,
  digestReportBundle,
  validatePublishPayload,
  verifyPublicationToken,
} from "@/lib/disagreement/publication";
import { publishDisagreementReport } from "@/lib/db/queries";

function safeHttpUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

function isSlugCollision(error: unknown): boolean {
  const cause = error instanceof Error && error.cause ? error.cause : error;
  return typeof cause === "object" && cause !== null &&
    "code" in cause && cause.code === "23505" &&
    "constraint_name" in cause && cause.constraint_name === "disagreement_reports_slug_idx";
}

export async function POST(request: NextRequest) {
  const requestId = request.headers.get("x-request-id") || createRequestId();
  if (!isDisagreementPublishingEnabled()) {
    return NextResponse.json(
      { error: "Publishing is not configured.", code: "FEATURE_DISABLED", requestId },
      { status: 404, headers: { "x-request-id": requestId } },
    );
  }

  let raw: unknown;
  try {
    raw = await readJsonBody(request, 512 * 1024);
  } catch (error) {
    if (error instanceof PayloadTooLargeError) return payloadTooLarge(requestId);
    return NextResponse.json(
      { error: "The request could not be understood.", code: "INVALID_REQUEST", requestId },
      { status: 400, headers: { "x-request-id": requestId } },
    );
  }

  const body = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const validated = validatePublishPayload(body);
  if ("error" in validated) {
    return NextResponse.json(
      { error: validated.error, code: "INVALID_REQUEST", requestId },
      { status: 400, headers: { "x-request-id": requestId } },
    );
  }

  const secret = process.env.REPORT_PUBLICATION_SECRET ?? "";
  const digest = digestReportBundle(validated.report, validated.graph);
  if (
    typeof body.publicationToken !== "string" ||
    !verifyPublicationToken({ token: body.publicationToken, digest, secret })
  ) {
    return NextResponse.json(
      { error: "The publication token is invalid or expired.", code: "INVALID_REQUEST", requestId },
      { status: 401, headers: { "x-request-id": requestId } },
    );
  }

  const source = body.source && typeof body.source === "object"
    ? (body.source as { kind?: string; url?: string; platform?: string })
    : {};

  try {
    const manage = createManageToken();
    let slug = createReportSlug();
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        await publishDisagreementReport({
          slug,
          title: validated.report.title,
          diagnosisHeadline: validated.report.diagnosis.headline,
          diagnosisPattern: validated.report.diagnosis.pattern,
          primaryCrux: validated.report.cruxes[0]?.question ?? null,
          report: validated.report,
          graph: validated.graph,
          reportDigest: digest,
          provider: validated.report.provenance.provider,
          model: validated.report.provenance.model,
          promptVersion: validated.report.provenance.promptVersion,
          manageTokenHash: manage.hash,
          sourceKind: typeof source.kind === "string" ? source.kind : "pasted-text",
          sourceUrl: safeHttpUrl(source.url),
          sourcePlatform: typeof source.platform === "string" ? source.platform : null,
        });
        return NextResponse.json(
          { slug, url: `/d/${slug}`, manageToken: manage.raw },
          { headers: { "x-request-id": requestId, "Cache-Control": "no-store" } },
        );
      } catch (error) {
        // A lost response may follow a committed insert. Only a confirmed
        // slug collision is safe to retry with a different public URL.
        if (!isSlugCollision(error) || attempt === 2) throw error;
        slug = createReportSlug();
      }
    }
    throw new Error("Could not allocate a unique slug");
  } catch {
    // Database query errors can include report text in their parameters.
    return handleDisagreementError(new Error("Could not publish report"), requestId);
  }
}
