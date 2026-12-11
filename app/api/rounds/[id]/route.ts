import { NextRequest } from "next/server";
import { operationError, readBagState, readRound, reply, roundId, sessionFor, unavailable } from "@/lib/round-server";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!roundId.test(id)) return operationError("missing");
  try {
    if (request.nextUrl.searchParams.get("view") === "bag") {
      const bag = await readBagState(id);
      return bag ? reply(bag) : operationError("missing");
    }
    const session = sessionFor(request);
    const round = await readRound(id, session.value);
    return round ? reply(round, 200, session) : operationError("missing");
  } catch (error) { return unavailable(error); }
}
