import { readGameState } from "@/lib/game-state";
import { emptyGameState } from "@/types/game";

type Props = {
  searchParams: Promise<{ key?: string | string[] }>;
};

export default async function GameEstadoPage({ searchParams }: Props) {
  const sp = await searchParams;
  const key = typeof sp.key === "string" ? sp.key : undefined;
  const secret = process.env.GAME_STATE_READ_SECRET;

  if (secret && key !== secret) {
    return (
      <main className="mx-auto max-w-lg p-8 text-rose-700">
        <h1 className="text-xl font-bold">Acceso restringido</h1>
        <p className="mt-2 text-sm">
          Configurá <code className="rounded bg-rose-100 px-1">GAME_STATE_READ_SECRET</code>{" "}
          y abrí esta página con{" "}
          <code className="rounded bg-rose-100 px-1">?key=TU_SECRETO</code>.
        </p>
      </main>
    );
  }

  let state = emptyGameState();
  let readError: string | null = null;
  try {
    state = await readGameState();
  } catch (e) {
    readError = e instanceof Error ? e.message : String(e);
  }

  return (
    <main className="mx-auto max-w-2xl p-6 pb-16 text-rose-800">
      <h1 className="text-2xl font-bold text-rose-700">Estado del juego</h1>
      <p className="mt-2 text-sm text-rose-600">
        En Neon: tabla <code className="rounded bg-rose-100 px-1">public.game_state</code>{" "}
        (una fila <code className="rounded bg-rose-100 px-1">id = default</code>). Sin{" "}
        <code className="rounded bg-rose-100 px-1">DATABASE_URL</code> solo hay estado en
        memoria del servidor.
      </p>
      {readError && (
        <p className="mt-4 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-900">
          {readError}
        </p>
      )}
      <pre className="mt-6 overflow-x-auto rounded-2xl border border-rose-200 bg-white p-4 text-sm shadow-sm">
        {JSON.stringify(state, null, 2)}
      </pre>
    </main>
  );
}
