import { Home } from "@/components/home";

export default async function Page({ searchParams }: { searchParams: Promise<{ crear?: string }> }) {
  const { crear } = await searchParams;
  return <Home initiallyCreating={crear === "1"} />;
}
