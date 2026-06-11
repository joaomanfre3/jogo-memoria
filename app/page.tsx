"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Brain, RotateCcw, Timer, Trophy } from "lucide-react";
import {
  type Card,
  type Level,
  LEVELS,
  buildDeck,
  formatTime,
} from "@/lib/memoria";

const STORAGE_KEY = "jogo-memoria:recordes";

export default function Home() {
  const [level, setLevel] = useState<Level>(LEVELS[1]);
  const [cards, setCards] = useState<Card[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [lock, setLock] = useState(false);
  const [won, setWon] = useState(false);
  const [records, setRecords] = useState<Record<string, number>>({});
  const [hydrated, setHydrated] = useState(false);

  // Carrega recordes e inicia o jogo.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setRecords(JSON.parse(raw));
    } catch {
      /* localStorage indisponível */
    }
    setCards(buildDeck(LEVELS[1].pairs));
    setHydrated(true);
  }, []);

  // Cronômetro.
  useEffect(() => {
    if (!running || won) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [running, won]);

  // Avalia o par quando duas cartas estão viradas.
  useEffect(() => {
    if (flipped.length !== 2) return;
    setMoves((m) => m + 1);
    const [a, b] = flipped;
    if (cards[a].emoji === cards[b].emoji) {
      setCards((prev) => prev.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c)));
      setFlipped([]);
    } else {
      setLock(true);
      const t = setTimeout(() => {
        setFlipped([]);
        setLock(false);
      }, 800);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flipped]);

  // Detecta vitória.
  useEffect(() => {
    if (cards.length > 0 && cards.every((c) => c.matched)) {
      setRunning(false);
      setWon(true);
      setRecords((prev) => {
        const best = prev[level.id];
        if (best === undefined || seconds < best) {
          const next = { ...prev, [level.id]: seconds };
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
          } catch {
            /* ignora */
          }
          return next;
        }
        return prev;
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cards]);

  function newGame(l: Level) {
    setLevel(l);
    setCards(buildDeck(l.pairs));
    setFlipped([]);
    setMoves(0);
    setSeconds(0);
    setRunning(false);
    setLock(false);
    setWon(false);
  }

  function flip(index: number) {
    if (lock || won) return;
    if (flipped.includes(index) || cards[index].matched || flipped.length === 2) return;
    if (!running) setRunning(true);
    setFlipped((f) => [...f, index]);
  }

  if (!hydrated) return null;

  const best = records[level.id];

  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col gap-4 px-4 py-6">
      <header className="flex items-center gap-2 px-1">
        <Brain size={26} style={{ color: "var(--color-accent)" }} />
        <h1 className="text-2xl font-extrabold tracking-tight">Jogo da Memória</h1>
      </header>

      {/* Níveis */}
      <div className="flex gap-1 rounded-full bg-black/5 p-1">
        {LEVELS.map((l) => (
          <button
            key={l.id}
            onClick={() => newGame(l)}
            className={`flex-1 rounded-full py-1.5 text-sm font-semibold transition ${level.id === l.id ? "text-white" : "text-ink/50"}`}
            style={level.id === l.id ? { backgroundColor: "var(--color-accent)" } : undefined}
          >
            {l.label}
          </button>
        ))}
      </div>

      {/* Placar */}
      <div className="flex items-center justify-between rounded-2xl bg-white px-4 py-3 shadow-sm ring-1 ring-black/5">
        <span className="flex items-center gap-1.5 text-sm font-semibold"><Timer size={16} /> {formatTime(seconds)}</span>
        <span className="text-sm font-semibold">{moves} jogadas</span>
        <span className="flex items-center gap-1.5 text-sm text-ink/50"><Trophy size={15} /> {best !== undefined ? formatTime(best) : "—"}</span>
      </div>

      {/* Tabuleiro */}
      <div className="grid flex-1 content-start gap-2" style={{ gridTemplateColumns: `repeat(${level.cols}, minmax(0, 1fr))` }}>
        {cards.map((card, i) => {
          const up = flipped.includes(i) || card.matched;
          return (
            <button key={card.id} onClick={() => flip(i)} className="aspect-square" style={{ perspective: 600 }} aria-label="Carta">
              <div className={`card-3d relative h-full w-full ${up ? "flipped" : ""}`}>
                {/* Verso */}
                <div className="card-face absolute inset-0 flex items-center justify-center rounded-xl text-white" style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}>
                  <span className="text-xl opacity-60">?</span>
                </div>
                {/* Frente (emoji) */}
                <div className={`card-face card-back absolute inset-0 flex items-center justify-center rounded-xl bg-white text-3xl shadow-sm ring-1 ring-black/5 transition ${card.matched ? "opacity-60" : ""}`}>
                  {card.emoji}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Reiniciar */}
      <button onClick={() => newGame(level)} className="mx-auto flex items-center gap-2 rounded-full bg-black/5 px-5 py-2.5 text-sm font-semibold transition hover:bg-black/10">
        <RotateCcw size={16} /> Reiniciar
      </button>

      {/* Vitória */}
      <AnimatePresence>
        {won && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.8, y: 20 }} animate={{ scale: 1, y: 0 }} className="w-full max-w-xs rounded-3xl bg-white p-6 text-center shadow-2xl">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full" style={{ backgroundColor: "var(--color-accent)" }}>
                <Trophy size={32} className="text-white" />
              </div>
              <h2 className="mt-3 text-2xl font-extrabold">Você venceu! 🎉</h2>
              <p className="mt-1 text-ink/60">
                {moves} jogadas · {formatTime(seconds)}
                {best === seconds && <span className="block font-bold text-accent" style={{ color: "var(--color-accent)" }}>Novo recorde!</span>}
              </p>
              <button onClick={() => newGame(level)} className="mt-5 w-full rounded-xl py-3 font-bold text-white" style={{ backgroundColor: "var(--color-accent)" }}>
                Jogar de novo
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
