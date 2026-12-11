import type { Body, Note, Result } from "@/lib/tasting";

export type TableStage = keyof typeof poses;

export type TableState = {
  stage: TableStage;
  picks?: Note[];
  prediction?: Note | null;
  bodyChoice?: Body | null;
  ballotExiting?: boolean;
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
export const ballotMotion = { exit: 140, enter: 215, stagger: 14 };

export function ballotChipScale(elapsed: number, index: number, exiting: boolean) {
  if (exiting) {
    const progress = Math.max(0, Math.min(1, elapsed / ballotMotion.exit));
    return 1 - progress ** 2;
  }
  const progress = Math.max(0, Math.min(1, (elapsed - index * ballotMotion.stagger) / ballotMotion.enter));
  return 1 - (1 - progress) ** 3;
}

export const notePositions = {
  flores: [0, -2.59], nuez: [-2.18, -1.48], naranja: [2.18, -1.48],
  tostado: [-2.48, 0], frutal: [2.48, 0], miel: [-2.18, 1.48], caramelo: [2.18, 1.48], cacao: [0, 2.37],
} as const satisfies Record<Note, readonly [number, number]>;
export const boardNotes = Object.keys(notePositions) as Note[];

export const bodyPositions = { ligero: [-2.3, 0, .9], "con-cuerpo": [2.3, 0, 1.2] } as const;
export const revealStartX = -1.38;
const revealRowWidth = 2.15;

export function sceneMinimumWidth(stage: TableStage) {
  return stage === "reveal" ? 9.4 : minimumWidth;
}

export function projectTablePoint(stage: TableStage, x: number, y: number, z: number) {
  const { eye, target } = poses[stage];
  const dx = eye[0] - target[0];
  const dy = eye[1] - target[1];
  const dz = eye[2] - target[2];
  const horizontal = Math.hypot(dx, dz);
  const distance = Math.hypot(horizontal, dy);
  const rightX = dz / horizontal;
  const rightZ = -dx / horizontal;
  const tilt = dy / distance;
  const fromX = x - target[0];
  const fromZ = z - target[2];
  return {
    x: fromX * rightX + fromZ * rightZ,
    y: fromX * tilt * rightZ + (y - target[1]) * horizontal / distance - fromZ * tilt * rightX,
    tilt,
  };
}

export function revealRanks(result: Result) {
  const ranks: { note: Note | "empty"; count: number }[] = result.flavors.filter(({ count }) => count > 0);
  const empty = result.ballots.filter(({ notes }) => !notes.length).length;
  if (empty) ranks.push({ note: "empty", count: empty });
  const spacing = Math.min(1.04, 5.7 / Math.max(1, ranks.length));
  return ranks.map((rank, i) => ({ ...rank, spacing, z: (i - (ranks.length - 1) / 2) * spacing }));
}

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
  const ranks = revealRanks(result);
  const rankSpacing = ranks[0].spacing;
  const largest = Math.max(...ranks.map(({ count }) => count));
  const rankRows = Math.max(1, Math.ceil(Math.sqrt(largest * .76 * rankSpacing / revealRowWidth)));
  const rankColumns = Math.ceil(largest / rankRows);
  const size = Math.min(.76 * rankSpacing / rankRows, revealRowWidth / rankColumns);
  const used = ranks.map(() => 0);

  ballots.forEach((ballot, index) => {
    const notes: (Note | "empty")[] = ballot.notes.length ? ballot.notes : ["empty"];
    const start = chips[index];
    notes.forEach((note, position) => {
      const rank = ranks.findIndex((entry) => entry.note === note);
      const place = used[rank]++;
      const target = {
        ...start, note, scale: size * 1.05,
        x: revealStartX + (place % rankColumns) * size,
        z: ranks[rank].z + Math.floor(place / rankColumns) * size,
      };
      if (position === 0) chips[index] = target;
      else chips.push(target);
    });
  });
  return chips;
}
