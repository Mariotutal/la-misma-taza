import { NextRequest } from "next/server";
import { bodyOf, database, reply, sessionFor, unavailable } from "@/lib/round-server";
import { readCoffee } from "@/lib/tasting";

export async function POST(request: NextRequest) {
  const input = await bodyOf(request);
  const coffee = readCoffee(input);
  if (!coffee) return reply({ error: "Revisá el café u origen, el método y las notas de la bolsa." }, 400);
  const session = sessionFor(request);
  const twoStage = input !== null && typeof input === "object" && "twoStageReveal" in input && input.twoStageReveal === true;
  try {
    const [created] = await database<{ id: string }[]>("rounds?select=id", {
      host_session_id: session.value, origin: coffee.origin,
      method: coffee.method, method_detail: coffee.methodDetail ?? null, roaster_notes: coffee.roasterNotes,
      // Older clients keep their one-step reveal, even if they create a round during deployment.
      ...(twoStage ? { two_stage_reveal: true } : {}),
    }, true);
    return reply({ id: created.id, shareUrl: new URL("/ronda/" + created.id, request.url).href }, 201, session);
  } catch (error) { return unavailable(error); }
}
