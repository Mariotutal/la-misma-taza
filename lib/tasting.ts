export const notes = {
  cacao: "Cacao",
  naranja: "Naranja",
  caramelo: "Caramelo",
  flores: "Flores",
  nuez: "Nuez",
  miel: "Miel",
} as const;

export const noteKeys = Object.keys(notes) as Note[];
export const methods = { filtrado: "Filtrado", espresso: "Espresso" } as const;
export const bodies = { ligero: "Ligero", "con-cuerpo": "Con cuerpo" } as const;

export type Note = keyof typeof notes;
export type Body = keyof typeof bodies;
export type Method = keyof typeof methods;
export type Coffee = { origin: string; method: Method; roasterNotes: string | null };
export type Picks = { notes: Note[]; body: Body };
export type Ballot = Picks & { prediction: Note };

export type Result = {
  coffee: Coffee;
  ballots: Picks[];
  flavors: { note: Note; count: number }[];
  bodyCounts: Record<Body, number>;
  body: Body | "dividida";
  viewerPrediction: Note | null;
  predictionOutcome: "correcta" | "incorrecta" | "sin-ganadora" | null;
};

export type Round = {
  voteCount: number;
  isHost: boolean;
  hasVoted: boolean;
} & ({ phase: "open" } | { phase: "revealed"; result: Result });

export function readCoffee(value: unknown): Coffee | null {
  if (!value || typeof value !== "object") return null;
  const { origin, method, roasterNotes } = value as Record<string, unknown>;
  if (typeof origin !== "string" || !origin.trim() || origin.trim().length > 100) return null;
  if (method !== "filtrado" && method !== "espresso") return null;
  if (roasterNotes != null && (typeof roasterNotes !== "string" || roasterNotes.trim().length > 240)) return null;
  return { origin: origin.trim(), method, roasterNotes: typeof roasterNotes === "string" ? roasterNotes.trim() || null : null };
}

export function readBallot(value: unknown): Ballot | null {
  if (!value || typeof value !== "object") return null;
  const { notes: picks, body, prediction } = value as Record<string, unknown>;
  if (!Array.isArray(picks) || picks.length > 2 || new Set(picks).size !== picks.length) return null;
  if (!picks.every((note) => noteKeys.includes(note))) return null;
  if (body !== "ligero" && body !== "con-cuerpo") return null;
  if (!noteKeys.includes(prediction as Note)) return null;
  return { notes: noteKeys.filter((note) => picks.includes(note)), body, prediction: prediction as Note };
}

export function tally(coffee: Coffee, ballots: Picks[], viewerPrediction: Note | null): Result {
  const counts: Record<Note, number> = { cacao: 0, naranja: 0, caramelo: 0, flores: 0, nuez: 0, miel: 0 };
  const bodyCounts: Record<Body, number> = { ligero: 0, "con-cuerpo": 0 };
  for (const ballot of ballots) {
    for (const note of ballot.notes) counts[note] += 1;
    bodyCounts[ballot.body] += 1;
  }
  const flavors = noteKeys.map((note) => ({ note, count: counts[note] })).sort((a, b) => b.count - a.count);
  const body = bodyCounts.ligero === bodyCounts["con-cuerpo"] ? "dividida"
    : bodyCounts.ligero > bodyCounts["con-cuerpo"] ? "ligero" : "con-cuerpo";
  const top = flavors[0].count;
  const predictionOutcome = !viewerPrediction ? null
    : !top ? "sin-ganadora" : counts[viewerPrediction] === top ? "correcta" : "incorrecta";
  return { coffee, ballots, flavors, bodyCounts, body, viewerPrediction, predictionOutcome };
}
