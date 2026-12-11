import { NextRequest } from "next/server";
import { bodyOf, database, reply, sessionFor, unavailable } from "@/lib/round-server";
import { readCoffee } from "@/lib/tasting";

export async function POST(request: NextRequest) {
  const coffee = readCoffee(await bodyOf(request));
  if (!coffee) return reply({ error: "Revisá el origen, el método y las notas." }, 400);
  const session = sessionFor(request);
  try {
    const [created] = await database<{ id: string }[]>("rounds?select=id", {
      host_session_id: session.value, origin: coffee.origin,
      method: coffee.method, roaster_notes: coffee.roasterNotes,
    }, true);
    return reply({ id: created.id, shareUrl: new URL("/ronda/" + created.id, request.url).href }, 201, session);
  } catch (error) { return unavailable(error); }
}
