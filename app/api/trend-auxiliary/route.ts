import { sha256 } from "@/lib/market/fingerprint";
import { loadJapanInputs } from "@/lib/market/trend-japan-inputs";
import { NextResponse } from "next/server";
import snapshot from "@/data/processed/trend-auxiliary.json";
import credit from "@/data/processed/v5-opt-credit.json";
import volDerivatives from "@/data/processed/v5-opt-vol-derivatives.json";
import { loadTrendRiskInputs } from "@/lib/market/trend-risk-inputs";

/** Shared, versioned historical auxiliary inputs; never an alternative price feed. */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const force = params.get("refresh") === "1";
  const [japan, inputs] = await Promise.all([
    loadJapanInputs(force, params.get("sessions") ?? ""),
    loadTrendRiskInputs(
      {
        vix: snapshot.vix,
        credit: credit.values,
        vvix: volDerivatives.vvix,
        vix3m: volDerivatives.vix3m,
        skew: volDerivatives.skew,
        igCredit: volDerivatives.igCredit,
        move: volDerivatives.move,
      },
      force,
    ),
  ]);
  const body = JSON.stringify({ ...snapshot, ...japan, ...inputs });
  const identity = await sha256(body);
  const etag = `"${identity}"`;
  const headers = {
    "Cache-Control": "no-cache",
    ETag: etag,
    "X-Trend-Auxiliary-Identity": identity,
  };
  const ifNoneMatch = request.headers.get("if-none-match")?.trim();
  if (
    ifNoneMatch &&
    (ifNoneMatch === etag ||
      ifNoneMatch === `W/${etag}` ||
      ifNoneMatch === identity)
  ) {
    return new NextResponse(null, { status: 304, headers });
  }
  return new NextResponse(body, {
    headers: { ...headers, "Content-Type": "application/json" },
  });
}
