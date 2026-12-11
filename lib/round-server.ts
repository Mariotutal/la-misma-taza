import "server-only";
import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { tally, type BagState, type BagStatus, type Coffee, type Note, type Picks, type Round } from "@/lib/tasting";

const cookieName = "taza_session";
export const roundId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function sessionFor(request: NextRequest) {
  const cookie = request.cookies.get(cookieName)?.value;
  const existing = cookie && /^[a-f0-9]{64}$/.test(cookie) ? cookie : null;
  return { value: existing ?? randomBytes(32).toString("hex"), fresh: !existing };
}

export function reply(data: unknown, status = 200, session?: ReturnType<typeof sessionFor>) {
  const response = NextResponse.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
  if (session?.fresh) {
    response.cookies.set(cookieName, session.value, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return response;
}

export async function bodyOf(request: NextRequest): Promise<unknown> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) return null;
  try { return await request.json(); } catch { return null; }
}

export async function database<T>(path: string, body: unknown, returning = false): Promise<T> {
  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!base || !key) throw new Error("Missing Supabase server configuration");
  const headers: Record<string, string> = { apikey: key, "Content-Type": "application/json" };
  if (key.startsWith("eyJ")) headers.Authorization = "Bearer " + key;
  if (returning) headers.Prefer = "return=representation";
  const response = await fetch(new URL("/rest/v1/" + path, base), {
    method: "POST", cache: "no-store", headers, body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error("Supabase Data API " + response.status);
  return response.json() as Promise<T>;
}

type RawRound = {
  phase: "open" | "revealed"; voteCount: number; isHost: boolean; hasVoted: boolean;
  bagStatus?: BagStatus; coffee?: Coffee; ballots?: Picks[]; viewerPrediction?: Note | null;
};

export async function readRound(id: string, token: string): Promise<Round | null> {
  const raw = await database<RawRound | null>("rpc/taza_state", { p_round: id, p_session: token });
  if (!raw) return null;
  const flags = { voteCount: raw.voteCount, isHost: raw.isHost, hasVoted: raw.hasVoted };
  if (raw.phase === "open") return { ...flags, phase: "open" };
  if (!raw.coffee || !raw.ballots) throw new Error("Incomplete revealed round");
  // The previous schema made all existing notes visible with the vote results.
  const bagStatus = raw.bagStatus ?? (raw.coffee.roasterNotes ? "revealed" : "none");
  const coffee = bagStatus === "revealed" ? raw.coffee : { ...raw.coffee, roasterNotes: null };
  return { ...flags, phase: "revealed", bagStatus, result: tally(coffee, raw.ballots, raw.viewerPrediction ?? null) };
}

export function readBagState(id: string) {
  return database<BagState | null>("rpc/taza_bag_state", { p_round: id });
}

const errors: Record<string, [number, string]> = {
  missing: [404, "Esta ronda no existe."],
  forbidden: [403, "Tu sesión no tiene permiso para hacer esto."],
  closed: [409, "La ronda ya cerró."],
  duplicate: [409, "Ya enviaste un voto para esta ronda."],
  empty: [409, "Necesitás al menos un voto para revelar."],
  votes_hidden: [409, "Revelá los votos antes de mostrar las notas de la bolsa."],
  no_bag_notes: [409, "Esta ronda no tiene notas de la bolsa."],
};

export function operationError(code: string) {
  const [status, error] = errors[code] ?? [500, "Algo salió mal. Volvé a intentar."];
  return reply({ error }, status);
}

export function unavailable(error: unknown) {
  console.error(error instanceof Error ? error.message : "Round request failed");
  return reply({ error: "La mesa no está disponible en este momento. Volvé a intentar." }, 503);
}

export async function revealRound(request: NextRequest, id: string, operation: "taza_reveal" | "taza_reveal_bag") {
  if (!roundId.test(id)) return operationError("missing");
  const session = sessionFor(request);
  if (session.fresh) return operationError("forbidden");
  const origin = request.headers.get("origin");
  if (origin) {
    const target = new URL(request.url);
    // Next normalizes loopback addresses, while the browser sends the actual request host.
    target.host = request.headers.get("host") ?? target.host;
    if (origin !== target.origin) return operationError("forbidden");
  }
  try {
    const result = await database<string>("rpc/" + operation, { p_round: id, p_session: session.value });
    if (result !== "ok") return operationError(result);
    const state = operation === "taza_reveal_bag" ? await readBagState(id) : await readRound(id, session.value);
    return state ? reply(state) : operationError("missing");
  } catch (error) { return unavailable(error); }
}
