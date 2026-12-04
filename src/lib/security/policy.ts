import { z } from "zod";

export const roleSchema = z.enum(["student", "teacher", "admin", "auditor"]);
export const industrySchema = z.number().int().min(1).max(4);
export const attributesSchema = z.object({
  role: roleSchema,
  cohort: z.string().regex(/^[a-zA-Z0-9-]{1,64}$/),
  industries: z.array(industrySchema).min(1).max(4),
  active: z.boolean(),
}).strict();
export const principalSchema = attributesSchema.extend({ sub: z.string().min(1).max(200) });
export type Principal = z.infer<typeof principalSchema>;
export type Action = "note:create" | "note:read" | "note:review" | "access:manage" | "audit:read";
export type Resource = { owner: string; cohort: string; industry: number };

// Both role permission and resource/context attributes must match. Unknown actions deny.
export function permitted(actor: Principal, action: Action, resource?: Resource): boolean {
  if (!principalSchema.safeParse(actor).success || !actor.active) return false;
  if (action === "access:manage") return actor.role === "admin";
  if (action === "audit:read") return actor.role === "auditor";
  if (!resource || actor.cohort !== resource.cohort || !actor.industries.includes(resource.industry)) return false;
  if (action === "note:create") return actor.role === "student" && actor.sub === resource.owner;
  if (action === "note:read") return actor.role === "teacher" || (actor.role === "student" && actor.sub === resource.owner);
  return action === "note:review" && actor.role === "teacher";
}
