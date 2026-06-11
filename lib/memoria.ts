// Baralho e níveis do jogo da memória — lógica pura, sem React.

export interface Card {
  id: number;
  emoji: string;
  matched: boolean;
}

export interface Level {
  id: string;
  label: string;
  pairs: number;
  cols: number;
}

export const LEVELS: Level[] = [
  { id: "facil", label: "Fácil", pairs: 6, cols: 4 },
  { id: "medio", label: "Médio", pairs: 8, cols: 4 },
  { id: "dificil", label: "Difícil", pairs: 10, cols: 5 },
];

const POOL = [
  "🐶", "🐱", "🦊", "🐼", "🐨", "🦁", "🐸", "🐵",
  "🐷", "🦄", "🐯", "🐧", "🦉", "🐝", "🦋", "🐢",
  "🐙", "🦕", "🌵", "🍓", "🍕", "🚀", "🎈", "⚽",
];

/** Embaralha um array (Fisher–Yates). */
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Monta um baralho embaralhado com `pairs` pares. */
export function buildDeck(pairs: number): Card[] {
  const chosen = shuffle(POOL).slice(0, pairs);
  const doubled = shuffle([...chosen, ...chosen]);
  return doubled.map((emoji, id) => ({ id, emoji, matched: false }));
}

/** Formata segundos como "M:SS". */
export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}
