import { redirect } from "next/navigation";
import { SMART_ROUTES } from "@/lib/revo/industry-4/routes";

export default function Page() { redirect(SMART_ROUTES.smartBriefing); }
