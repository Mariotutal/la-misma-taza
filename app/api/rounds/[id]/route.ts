import { NextRequest } from "next/server";
import { operationError, readRound, reply, roundId, sessionFor, unavailable } from "@/lib/round-server";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!roundId.test(id)) return operationError("missing");
  const session = sessionFor(request);
  try {
    const round = await readRound(id, session.value);
    return round ? reply(round, 200, session) : operationError("missing");
  } catch (error) { return unavailable(error); }
}
