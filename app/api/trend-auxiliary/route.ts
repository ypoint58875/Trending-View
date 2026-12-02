import { NextResponse } from "next/server";
import snapshot from "@/data/processed/trend-auxiliary.json";
import credit from "@/data/processed/v5-opt-credit.json";
import volDerivatives from "@/data/processed/v5-opt-vol-derivatives.json";
import { loadTrendRiskInputs } from "@/lib/market/trend-risk-inputs";

/** Shared, versioned historical auxiliary inputs; never an alternative price feed. */
export async function GET(request: Request) {
  const inputs = await loadTrendRiskInputs(
    {
      vix: snapshot.vix,
      credit: credit.values,
      vvix: volDerivatives.vvix,
      vix3m: volDerivatives.vix3m,
      skew: volDerivatives.skew,
      igCredit: volDerivatives.igCredit,
      move: volDerivatives.move,
    },
    new URL(request.url).searchParams.get("refresh") === "1",
  );
  return NextResponse.json({ ...snapshot, ...inputs }, { headers: {
    "Cache-Control": "no-store",
    "X-Trend-Auxiliary-Identity": `${snapshot.metadata.identity}:${credit.source.sha256}:${volDerivatives.source.sha256}:${inputs.vix.at(-1)?.date}:${inputs.credit.at(-1)?.date}:${inputs.vvix.at(-1)?.date}:${inputs.vix3m.at(-1)?.date}:${inputs.move.at(-1)?.date}`,
  } });
}
