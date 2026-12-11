import { RoundPlay } from "@/components/round-play";

export default async function RoundPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RoundPlay key={id} id={id} />;
}
