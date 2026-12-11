import { NextRequest } from "next/server";
import { bodyOf, database, operationError, reply, roundId, sessionFor, unavailable } from "@/lib/round-server";
import { readBallot } from "@/lib/tasting";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!roundId.test(id)) return operationError("missing");
  const ballot = readBallot(await bodyOf(request));
  if (!ballot) return reply({ error: "Revisá las notas, el cuerpo y tu predicción." }, 400);
  const session = sessionFor(request);
  if (session.fresh) return operationError("forbidden");
  try {
    const result = await database<string>("rpc/taza_vote", {
      p_round: id, p_session: session.value,
      p_notes: ballot.notes, p_body: ballot.body, p_prediction: ballot.prediction, p_other_note: ballot.otherNote ?? null,
    });
    return result === "ok" ? reply({ hasVoted: true }) : operationError(result);
  } catch (error) { return unavailable(error); }
}
