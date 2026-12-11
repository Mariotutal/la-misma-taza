import { NextRequest } from "next/server";
import { database, operationError, readRound, reply, roundId, sessionFor, unavailable } from "@/lib/round-server";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!roundId.test(id)) return operationError("missing");
  const session = sessionFor(request);
  if (session.fresh) return operationError("forbidden");
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return operationError("forbidden");
  try {
    const result = await database<string>("rpc/taza_reveal", { p_round: id, p_session: session.value });
    return result === "ok" ? reply(await readRound(id, session.value)) : operationError(result);
  } catch (error) { return unavailable(error); }
}
