import { NextResponse } from "next/server";
import snapshot from "@/data/processed/trend-auxiliary.json";
import credit from "@/data/processed/v5-opt-credit.json";

/** Shared, versioned historical auxiliary inputs; never an alternative price feed. */
export async function GET() {
  return NextResponse.json({ ...snapshot, credit: credit.values }, { headers: {
    "Cache-Control": "public, max-age=3600",
    "X-Trend-Auxiliary-Identity": `${snapshot.metadata.identity}:${credit.source.sha256}`,
  } });
}
