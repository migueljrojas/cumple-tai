import { neon } from "@neondatabase/serverless";
import {
  emptyGameState,
  type GameState,
  type PlanLetter,
} from "@/types/game";

const ROW_ID = "default";

let devMemory: GameState = emptyGameState();

function normalizeRow(r: {
  plan: string | null;
  first_curiosity: string | null;
  second_curiosity: string | null;
  updated_at: string | Date | null;
}): GameState {
  const plan =
    r.plan === "A" || r.plan === "B" ? (r.plan as PlanLetter) : null;
  const firstCuriosity =
    r.first_curiosity === "yes" || r.first_curiosity === "no"
      ? r.first_curiosity
      : null;
  const secondCuriosity =
    r.second_curiosity === "yes" || r.second_curiosity === "no"
      ? r.second_curiosity
      : null;
  let updatedAt: string | null = null;
  if (r.updated_at != null) {
    updatedAt =
      r.updated_at instanceof Date
        ? r.updated_at.toISOString()
        : String(r.updated_at);
  }
  return { plan, firstCuriosity, secondCuriosity, updatedAt };
}

function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url || url.length === 0) {
    return null;
  }
  return neon(url);
}

/**
 * Con DATABASE_URL: lee de Neon. Si la query falla (tabla inexistente, etc.), lanza error.
 * Sin DATABASE_URL: memoria en proceso (dev).
 */
export async function readGameState(): Promise<GameState> {
  const sql = getSql();
  if (!sql) {
    return { ...devMemory };
  }

  try {
    const rows = await sql`
      SELECT plan, first_curiosity, second_curiosity, updated_at
      FROM game_state
      WHERE id = ${ROW_ID}
    `;
    if (!rows.length) {
      return emptyGameState();
    }
    return normalizeRow(rows[0] as Parameters<typeof normalizeRow>[0]);
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    console.error("[game-state] Neon SELECT failed:", err);
    throw new Error(
      `${detail}. Ejecutá el SQL de neon-schema.sql en Neon (SQL Editor) y revisá DATABASE_URL.`,
    );
  }
}

type Patch = Partial<{
  plan: PlanLetter;
  firstCuriosity: "yes" | "no";
  secondCuriosity: "yes" | "no";
}>;

export async function applyGameStatePatch(
  patch: Patch,
): Promise<{ ok: true; state: GameState } | { ok: false; error: string }> {
  let current: GameState;
  try {
    current = await readGameState();
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return { ok: false, error: `Lectura: ${msg}` };
  }

  const next: GameState = { ...current };

  if (patch.plan !== undefined) {
    if (current.plan !== null) {
      if (current.plan === patch.plan) {
        return { ok: true, state: { ...current } };
      }
      return { ok: false, error: "Plan ya elegido" };
    }
    if (patch.plan !== "A" && patch.plan !== "B") {
      return { ok: false, error: "Plan inválido" };
    }
    next.plan = patch.plan;
  }

  if (patch.firstCuriosity !== undefined) {
    if (current.firstCuriosity !== null) {
      if (current.firstCuriosity === patch.firstCuriosity) {
        return { ok: true, state: { ...current } };
      }
      return { ok: false, error: "Respuesta no permitida" };
    }
    if (current.plan === null) {
      return { ok: false, error: "Respuesta no permitida" };
    }
    if (patch.firstCuriosity !== "yes" && patch.firstCuriosity !== "no") {
      return { ok: false, error: "Valor inválido" };
    }
    next.firstCuriosity = patch.firstCuriosity;
  }

  if (patch.secondCuriosity !== undefined) {
    if (current.secondCuriosity !== null) {
      if (current.secondCuriosity === patch.secondCuriosity) {
        return { ok: true, state: { ...current } };
      }
      return { ok: false, error: "Respuesta no permitida" };
    }
    if (current.firstCuriosity !== "yes") {
      return { ok: false, error: "Respuesta no permitida" };
    }
    if (patch.secondCuriosity !== "yes" && patch.secondCuriosity !== "no") {
      return { ok: false, error: "Valor inválido" };
    }
    next.secondCuriosity = patch.secondCuriosity;
  }

  next.updatedAt = new Date().toISOString();

  const sql = getSql();
  if (!sql) {
    devMemory = next;
    return { ok: true, state: { ...next } };
  }

  try {
    await sql`
      INSERT INTO game_state (id, plan, first_curiosity, second_curiosity, updated_at)
      VALUES (
        ${ROW_ID},
        ${next.plan},
        ${next.firstCuriosity},
        ${next.secondCuriosity},
        ${next.updatedAt}
      )
      ON CONFLICT (id) DO UPDATE SET
        plan = EXCLUDED.plan,
        first_curiosity = EXCLUDED.first_curiosity,
        second_curiosity = EXCLUDED.second_curiosity,
        updated_at = EXCLUDED.updated_at
    `;
    return { ok: true, state: { ...next } };
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    console.error("[game-state] Neon INSERT failed:", err);
    return {
      ok: false,
      error: `Escritura Neon: ${detail}. ¿Existe la tabla game_state? Ver neon-schema.sql.`,
    };
  }
}
