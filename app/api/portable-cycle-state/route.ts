import { NextResponse } from "next/server";
import {
  readPortableCycleState,
  writePortableCycleState,
} from "@/lib/market/portable-cycle-state";

export const dynamic = "force-dynamic";

export async function GET() {
  const state = await readPortableCycleState();
  return NextResponse.json(state, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      profiles?: unknown;
      task?: unknown;
      clearTask?: boolean;
    };
    const state = await writePortableCycleState(body ?? {});
    return NextResponse.json(state, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: "INVALID_PORTABLE_CYCLE_STATE" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }
}
