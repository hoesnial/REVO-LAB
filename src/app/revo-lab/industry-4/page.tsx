import { redirect } from "next/navigation";
import { REVO_ROUTES } from "@/lib/revo/routes";
export default function Page() { redirect(REVO_ROUTES.smartBriefing); }
