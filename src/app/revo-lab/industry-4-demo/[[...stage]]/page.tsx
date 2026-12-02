import { notFound, redirect } from "next/navigation";
import { smartRoute } from "@/lib/revo/industry-4/routes";

export default async function LegacySmartRoute({ params }: { params: Promise<{ stage?: string[] }> }) {
  const { stage = [] } = await params;
  if (stage.length === 0) redirect(smartRoute("briefing"));
  if (stage.length !== 1) notFound();
  switch (stage[0]) {
    case "briefing": case "explore": case "assembly": case "experiment": case "reflection": case "completed":
      redirect(smartRoute(stage[0]));
    default:
      notFound();
  }
}
