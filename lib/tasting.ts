export const notes = {
  cacao: "Cacao",
  naranja: "Cítricos", // Existing rounds stored this family as naranja.
  frutal: "Otras frutas",
  caramelo: "Caramelo",
  flores: "Flores",
  nuez: "Nuez",
  miel: "Miel",
  tostado: "Tostado",
} as const;

export const noteKeys = Object.keys(notes) as Note[];
export const methods = { filtrado: "Filtrado", espresso: "Espresso", otro: "Otro método" } as const;
export const bodies = { ligero: "Ligero", "con-cuerpo": "Con cuerpo" } as const;
export const methodDetailLimit = 60;
export const otherNoteLimit = 80;

export type Note = keyof typeof notes;
export type Body = keyof typeof bodies;
export type Method = keyof typeof methods;
export type Coffee = { origin: string; method: Method; methodDetail?: string | null; roasterNotes: string | null };
export type Picks = { notes: Note[]; body: Body; otherNote?: string | null };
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

export function leadingFlavors(flavors: Result["flavors"]) {
  const top = flavors[0]?.count ?? 0;
  return top ? flavors.filter(({ count }) => count === top) : [];
}

export type BagStatus = "none" | "hidden" | "revealed";
export type BagState = { bagStatus: BagStatus; roasterNotes: string | null };

export type Round = {
  voteCount: number;
  isHost: boolean;
  hasVoted: boolean;
} & ({ phase: "open" } | { phase: "revealed"; bagStatus: BagStatus; result: Result });

export function readCoffee(value: unknown): Coffee | null {
  if (!value || typeof value !== "object") return null;
  const { origin, method, methodDetail, roasterNotes } = value as Record<string, unknown>;
  if (typeof origin !== "string" || !origin.trim() || origin.trim().length > 100) return null;
  if (method !== "filtrado" && method !== "espresso" && method !== "otro") return null;
  if (methodDetail != null && (method !== "otro" || typeof methodDetail !== "string" || methodDetail.trim().length > methodDetailLimit)) return null;
  if (roasterNotes != null && (typeof roasterNotes !== "string" || roasterNotes.trim().length > 240)) return null;
  return {
    origin: origin.trim(), method,
    methodDetail: typeof methodDetail === "string" ? methodDetail.trim() || null : null,
    roasterNotes: typeof roasterNotes === "string" ? roasterNotes.trim() || null : null,
  };
}

export function readBallot(value: unknown): Ballot | null {
  if (!value || typeof value !== "object") return null;
  const { notes: picks, body, prediction, otherNote } = value as Record<string, unknown>;
  if (!Array.isArray(picks) || picks.length > 2 || new Set(picks).size !== picks.length) return null;
  if (!picks.every((note) => noteKeys.includes(note))) return null;
  if (body !== "ligero" && body !== "con-cuerpo") return null;
  if (!noteKeys.includes(prediction as Note)) return null;
  if (otherNote != null && (typeof otherNote !== "string" || otherNote.trim().length > otherNoteLimit)) return null;
  return {
    notes: noteKeys.filter((note) => picks.includes(note)), body, prediction: prediction as Note,
    otherNote: typeof otherNote === "string" ? otherNote.trim() || null : null,
  };
}

export function tally(coffee: Coffee, ballots: Picks[], viewerPrediction: Note | null): Result {
  const counts = Object.fromEntries(noteKeys.map((note) => [note, 0])) as Record<Note, number>;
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
