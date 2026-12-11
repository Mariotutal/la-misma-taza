import { NextRequest } from "next/server";
import { revealRound } from "@/lib/round-server";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return revealRound(request, id, "taza_reveal_bag");
}
