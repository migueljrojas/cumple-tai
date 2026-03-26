"use client";

import { useEffect, useState } from "react";

/** 2 abr 2026, 00:00 en Venezuela (UTC−4, sin DST). */
const REVEAL_AT_MS = new Date("2026-04-02T00:00:00-04:00").getTime();

function formatRemaining(totalMs: number) {
  if (totalMs <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const totalSec = Math.floor(totalMs / 1000);
  const seconds = totalSec % 60;
  const totalMin = Math.floor(totalSec / 60);
  const minutes = totalMin % 60;
  const totalHours = Math.floor(totalMin / 60);
  const hours = totalHours % 24;
  const days = Math.floor(totalHours / 24);
  return { days, hours, minutes, seconds };
}

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function HomeContent() {
  return (
    <main className="flex w-full flex-1 flex-col items-center gap-5 px-4 pb-8 pt-5">
      <div className="flex w-full flex-col items-center gap-3 text-center">
        <h1 className="text-2xl font-light leading-tight tracking-tight text-rose-700">
          La clave está al final del video
        </h1>
        <p className="text-sm font-semibold leading-normal text-rose-700">
          (Dura minuto y medio para que no sea una cadena)
        </p>
        <p className="mt-1 min-h-11 items-center justify-center px-2 py-1 text-[0.85rem] text-rose-700">
          Si abajo no se reproduce,
          <a
            className="mt-1 inline min-h-11 items-center justify-center px-2 py-1 text-[0.85rem] font-semibold text-rose-700"
            href="/assets/final-cut.mp4"
            download="final-cut.mp4"
          >
            descargalo aquí :)
          </a>
        </p>
      </div>

      <div className="mt-2 aspect-[9/16] w-[80vw] max-w-full overflow-hidden rounded-xl bg-black shadow-[0_8px_32px_rgba(0,0,0,0.18)]">
        <video
          className="block size-full object-contain"
          src="/assets/final-cut.mp4"
          controls
          playsInline
          preload="metadata"
          aria-label="Video vertical"
        />
      </div>
    </main>
  );
}

function Countdown({ remainingMs }: { remainingMs: number }) {
  const { days, hours, minutes, seconds } = formatRemaining(remainingMs);

  const cells = [
    {
      key: "d",
      display: String(days),
      label: days === 1 ? "día" : "días",
    },
    {
      key: "h",
      display: pad2(hours),
      label: hours === 1 ? "hora" : "horas",
    },
    {
      key: "m",
      display: pad2(minutes),
      label: minutes === 1 ? "minuto" : "minutos",
    },
    {
      key: "s",
      display: pad2(seconds),
      label: seconds === 1 ? "segundo" : "segundos",
    },
  ] as const;

  return (
    <main className="flex min-h-[60vh] w-full flex-1 flex-col items-center justify-center gap-8 px-4 py-12 text-center text-rose-700">
      <div>
        <h3 className="text-md mb-12">
          Como buena ariana que eres, se que no te gusta esperar, pero sino no sería regalo de cumple.
          <br />
          (no rompas la caja jaja)
        </h3>
        <p className="text-xs font-light uppercase tracking-widest text-rose-700/80">
          LA CLAVE SE REVELA EN:
        </p>
      </div>

      <div
        className="w-3/4 grid grid-cols-4 gap-2"
        aria-live="polite"
      >
        {cells.map(({ key, display, label }) => (
          <div key={key} className="flex flex-col items-center gap-1">
            <span className="text-3xl font-bold tabular-nums sm:text-4xl">
              {display}
            </span>
            <span className="text-sm font-light">{label}</span>
          </div>
        ))}
      </div>
    </main>
  );
}

export function HomeGate() {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  if (now === null) {
    return (
      <main className="flex min-h-[40vh] w-full flex-1 items-center justify-center px-4">
        <p className="text-rose-700">Preparando…</p>
      </main>
    );
  }

  const remaining = REVEAL_AT_MS - now;
  if (remaining > 0) {
    return <Countdown remainingMs={remaining} />;
  }

  return <HomeContent />;
}
