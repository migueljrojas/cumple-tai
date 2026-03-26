"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { GameState, PlanLetter } from "@/types/game";
import { emptyGameState } from "@/types/game";

const fetchState: RequestInit = { cache: "no-store" };

function otherPlan(p: PlanLetter): PlanLetter {
  return p === "A" ? "B" : "A";
}

function PlanButton({
  label,
  selected,
  disabled,
  onClick,
}: {
  label: PlanLetter;
  selected: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  const base =
    "relative flex min-h-[7.5rem] flex-1 select-none flex-col items-center justify-center rounded-2xl px-4 py-8 text-2xl font-bold transition-all duration-100 sm:min-h-[8.5rem] sm:px-6 sm:py-10 sm:text-3xl";

  const raised3d =
    "border-t-2 border-rose-200/90 border-b-8 border-b-rose-950 bg-rose-500 text-white shadow-[inset_0_-4px_0_rgba(255,255,255,0.12)] hover:brightness-110 active:translate-y-1 active:border-b-0 active:shadow-[inset_0_2px_8px_rgba(0,0,0,0.2)]";

  const pressedSelected =
    "translate-y-1 border-b-0 border-t-0 bg-rose-600 text-white shadow-[inset_0_4px_14px_rgba(0,0,0,0.22)] ring-4 ring-rose-700 ring-offset-4 ring-offset-rose-200";

  const mutedLocked =
    "cursor-not-allowed border-b-4 border-t border-rose-300/40 border-b-rose-900/40 bg-rose-300/70 text-rose-100/90 shadow-none";

  let cls = base;
  if (disabled && !selected) {
    cls += ` ${mutedLocked}`;
  } else if (selected) {
    cls += ` ${pressedSelected}`;
  } else {
    cls += ` ${raised3d}`;
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cls}
    >
      <span className="drop-shadow-sm">Plan</span>
      <span className="text-4xl leading-none sm:text-5xl">{label}</span>
    </button>
  );
}

function Card({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="w-full rounded-2xl border border-rose-200/80 bg-white p-5 shadow-md sm:p-6">
      <h2 className="mb-4 text-center text-xl font-bold text-rose-700 sm:text-2xl">
        {title}
      </h2>
      {children}
    </div>
  );
}

const blockSmCls =
  "min-h-[4.5rem] flex-1 select-none rounded-2xl border-t-2 border-rose-200/90 border-b-8 border-b-rose-950 bg-rose-500 px-4 py-5 text-2xl font-bold text-white shadow-[inset_0_-4px_0_rgba(255,255,255,0.12)] transition-all duration-100 hover:brightness-110 active:translate-y-1 active:border-b-0 active:shadow-[inset_0_2px_8px_rgba(0,0,0,0.2)] sm:min-h-20 sm:text-3xl";

function BlockYesNo({
  onYes,
  onNo,
}: {
  onYes: () => void;
  onNo: () => void;
}) {
  return (
    <div className="flex flex-row gap-4 sm:gap-6">
      <button type="button" className={blockSmCls} onClick={onYes}>
        Sí
      </button>
      <button type="button" className={blockSmCls} onClick={onNo}>
        No
      </button>
    </div>
  );
}

async function postPatch(
  patch: Record<string, string>,
): Promise<{ ok: boolean; state?: GameState; error?: string }> {
  const res = await fetch("/api/game/state", {
    ...fetchState,
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  const data = (await res.json().catch(() => ({}))) as {
    state?: GameState;
    error?: string;
  };
  if (res.ok && data.state) {
    return { ok: true, state: data.state };
  }
  return { ok: false, error: data.error };
}

export function GameClient() {
  const [game, setGame] = useState<GameState>(emptyGameState());
  const [ready, setReady] = useState(false);
  const [backendError, setBackendError] = useState<string | null>(null);

  const hydrate = useCallback(async () => {
    const res = await fetch("/api/game/state", fetchState);
    const data = (await res.json()) as {
      state: GameState;
      dbError: string | null;
    };
    if (data.state) {
      setGame(data.state);
    }
    setBackendError(data.dbError ?? null);
  }, []);

  useEffect(() => {
    hydrate().finally(() => setReady(true));
  }, [hydrate]);

  const choosePlan = (p: PlanLetter) => {
    setGame((prev) => {
      if (prev.plan !== null) return prev;
      return { ...prev, plan: p, updatedAt: new Date().toISOString() };
    });
    void (async () => {
      const { ok, state, error } = await postPatch({ plan: p });
      if (ok && state) {
        setGame(state);
        setBackendError(null);
      } else {
        if (error) {
          setBackendError(error);
        }
        await hydrate();
      }
    })();
  };

  const answerFirst = (v: "yes" | "no") => {
    setGame((prev) => {
      if (prev.firstCuriosity !== null) return prev;
      return { ...prev, firstCuriosity: v, updatedAt: new Date().toISOString() };
    });
    void (async () => {
      const { ok, state, error } = await postPatch({ firstCuriosity: v });
      if (ok && state) {
        setGame(state);
        setBackendError(null);
      } else {
        if (error) {
          setBackendError(error);
        }
        await hydrate();
      }
    })();
  };

  const answerSecond = (v: "yes" | "no") => {
    setGame((prev) => {
      if (prev.secondCuriosity !== null) return prev;
      return { ...prev, secondCuriosity: v, updatedAt: new Date().toISOString() };
    });
    void (async () => {
      const { ok, state, error } = await postPatch({ secondCuriosity: v });
      if (ok && state) {
        setGame(state);
        setBackendError(null);
      } else {
        if (error) {
          setBackendError(error);
        }
        await hydrate();
      }
    })();
  };

  const chosen = game.plan;
  const other = chosen ? otherPlan(chosen) : null;

  if (!ready) {
    return (
      <main className="mx-auto flex max-w-lg flex-1 items-center justify-center p-8 text-rose-700">
        <p>Cargando…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-lg flex-col gap-6 p-4 pb-12 text-rose-700">
      {backendError && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-900"
        >
          {backendError}
        </div>
      )}
      <h1 className="text-center text-2xl font-light leading-tight tracking-tight">
        Te propongo un plan para poder festejar contigo un pedacito de tu cumple :)
      </h1>

      <p className="text-center font-semibold">
        Elegí una de las siguientes opciones:
      </p>

      <div className="flex w-full flex-row gap-4 sm:gap-6">
        <PlanButton
          label="A"
          selected={chosen === "A"}
          disabled={chosen !== null && chosen !== "A"}
          onClick={() => choosePlan("A")}
        />
        <PlanButton
          label="B"
          selected={chosen === "B"}
          disabled={chosen !== null && chosen !== "B"}
          onClick={() => choosePlan("B")}
        />
      </div>

      {chosen && (
        <>
          <Card title={`PLAN ${chosen}`}>
            <p className="mb-4 text-center">
              <span className="font-bold">Día de Spa para 2 AMIGOS</span>
            </p>
            <p className="mb-2 font-semibold">Incluye:</p>
            <ul className="list-inside list-disc space-y-1 pl-1 text-left">
              <li>Sauna</li>
              <li>Masajes</li>
              <li>Almuerzo</li>
              <li>Muchas sonrisas y consentimientos varios</li>
            </ul>
          </Card>

          {game.firstCuriosity === null && (
            <>
              <p className="text-center text-base leading-relaxed">
                El plan {other} también estaba bueno. ¿Te gustaría saber cuál es?
              </p>
              <BlockYesNo
                onYes={() => answerFirst("yes")}
                onNo={() => answerFirst("no")}
              />
            </>
          )}

          {game.firstCuriosity === "no" && (
            <div className="space-y-4 rounded-2xl border border-rose-200/80 bg-white p-5 text-center shadow-md">
              <p className="text-lg leading-relaxed">
                Bueno, el plan elegido seguro que te gustará :)
              </p>
              <p className="text-center text-xl font-light leading-relaxed">
                Gracias por darme la oportunidad de hacerte feliz
              </p>
            </div>
          )}

          {game.firstCuriosity === "yes" && other && (
            <>
              <Card title={`PLAN ${other}`}>
                <p className="mb-4 text-center font-bold">
                  Fin de semana con Adri y Tu Mami para la playa
                </p>
                <p className="mb-2 font-semibold">Incluye:</p>
                <ul className="list-inside list-disc space-y-1 pl-1 text-left">
                  <li>Traslados</li>
                  <li>Hospedajes</li>
                  <li>Comidas y bebidas</li>
                  <li>y mucha felicidad</li>
                </ul>
              </Card>

              {game.secondCuriosity === null && (
                <>
                  <p className="text-center text-base leading-relaxed">
                    ¿Te gustaría hacer este plan también?
                  </p>
                  <BlockYesNo
                    onYes={() => answerSecond("yes")}
                    onNo={() => answerSecond("no")}
                  />
                </>
              )}

              {game.secondCuriosity === "yes" && (
                <p className="text-center text-xl font-light leading-relaxed">
                  Gracias por darme la oportunidad de hacerte feliz
                </p>
              )}

              {game.secondCuriosity === "no" && (
                <p className="text-center font-light leading-relaxed">
                  Está bien, igualmente, gracias por la oportunidad de hacerte
                  feliz
                </p>
              )}
            </>
          )}
        </>
      )}
    </main>
  );
}
