import type { Note, Result } from "@/lib/tasting";

export type TableStage = keyof typeof poses;

export type TableState = {
  stage: TableStage;
  picks?: Note[];
  prediction?: Note | null;
  voteCount?: number;
  result?: Result;
};

export const poses = {
  home: { eye: [0, 5, 8], target: [0, .37, .12], span: 5.75, cup: [0, 0] },
  setup: { eye: [2, 5.6, 6], target: [0, .46, 0], span: 3.15, cup: [0, 0] },
  ballot: { eye: [0, 9, .001], target: [0, 0, 0], span: 7.25, cup: [0, 0] },
  waiting: { eye: [0, 6.6, 9.2], target: [0, .13, .08], span: 7.1, cup: [0, -1.17] },
  reveal: { eye: [-1.35, 8.6, 7], target: [0, .12, 0], span: 6.2, cup: [2.44, -.23] },
} as const;

export const minimumWidth = 6.8;
export const chipRadius = .435;
export const chipHeight = .089;

export type VoteChip = {
  x: number;
  z: number;
  startX: number;
  startZ: number;
  scale: number;
  note?: Note | "empty";
};

export function layoutVotes(stage: TableStage, voteCount: number, result?: Result): VoteChip[] {
  const ballots = stage === "reveal" ? result?.ballots ?? [] : [];
  const amount = stage === "reveal" ? ballots.length : stage === "waiting" ? voteCount : 0;
  if (!amount) return [];

  const columns = Math.min(8, Math.max(5, Math.ceil(Math.sqrt(amount * 1.8))));
  const spacing = Math.min(.86, 5.3 / columns, 2.1 / Math.ceil(amount / columns));
  const chips = Array.from({ length: amount }, (_, i) => {
    const x = (i % columns - (Math.min(amount, columns) - 1) / 2) * spacing;
    const z = 1.09 + Math.floor(i / columns) * spacing;
    return { x, z, startX: x, startZ: z, scale: Math.min(1, spacing * 1.03) } as VoteChip;
  });

  if (!result || stage !== "reveal") return chips;
  const ranks: { note: Note | "empty"; count: number }[] = result.flavors.filter(({ count }) => count > 0);
  const empty = ballots.filter((ballot) => !ballot.notes.length).length;
  if (empty) ranks.push({ note: "empty", count: empty });
  const rankSpacing = Math.min(.94, 5 / ranks.length);
  const largest = Math.max(...ranks.map(({ count }) => count));
  const rankRows = Math.max(1, Math.ceil(Math.sqrt(largest * .76 * rankSpacing / 3.9)));
  const rankColumns = Math.ceil(largest / rankRows);
  const size = Math.min(.76 * rankSpacing / rankRows, 3.9 / rankColumns);
  const used = ranks.map(() => 0);

  ballots.forEach((ballot, index) => {
    const notes: (Note | "empty")[] = ballot.notes.length ? ballot.notes : ["empty"];
    const start = chips[index];
    notes.forEach((note, position) => {
      const rank = ranks.findIndex((entry) => entry.note === note);
      const place = used[rank]++;
      const target = {
        ...start, note, scale: size * 1.05,
        x: -3.54 + (place % rankColumns) * size,
        z: (rank - (ranks.length - 1) / 2) * rankSpacing + Math.floor(place / rankColumns) * size,
      };
      if (position === 0) chips[index] = target;
      else chips.push(target);
    });
  });
  return chips;
}
