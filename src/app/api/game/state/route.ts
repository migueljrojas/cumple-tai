import { NextResponse } from "next/server";
import { applyGameStatePatch, readGameState } from "@/lib/game-state";
import type { PlanLetter } from "@/types/game";
import { emptyGameState } from "@/types/game";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const state = await readGameState();
    return NextResponse.json({ state, dbError: null as string | null });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error("[api/game/state GET]", e);
    return NextResponse.json({
      state: emptyGameState(),
      dbError: message,
    });
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const o = body as Record<string, unknown>;
  const patch: Parameters<typeof applyGameStatePatch>[0] = {};

  if ("plan" in o) {
    patch.plan = o.plan as PlanLetter;
  }
  if ("firstCuriosity" in o) {
    patch.firstCuriosity = o.firstCuriosity as "yes" | "no";
  }
  if ("secondCuriosity" in o) {
    patch.secondCuriosity = o.secondCuriosity as "yes" | "no";
  }

  const patchKeys = Object.keys(patch).filter(
    (k) => patch[k as keyof typeof patch] !== undefined,
  );
  if (patchKeys.length === 0) {
    return NextResponse.json({ error: "Sin cambios" }, { status: 400 });
  }
  if (patchKeys.length > 1) {
    return NextResponse.json(
      { error: "Un solo campo por solicitud" },
      { status: 400 },
    );
  }

  const result = await applyGameStatePatch(patch);
  if (result.ok === false) {
    const isDb =
      result.error.startsWith("Lectura:") ||
      result.error.startsWith("Escritura Neon:");
    return NextResponse.json(
      { error: result.error },
      { status: isDb ? 503 : 409 },
    );
  }

  return NextResponse.json({ state: result.state });
}
