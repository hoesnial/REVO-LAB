import { z } from "zod";
import path from "node:path";

const httpsUrl = z.url().refine(value => new URL(value).protocol === "https:");
const schema = z.object({
  origin: httpsUrl,
  issuer: httpsUrl,
  clientId: z.string().min(1),
  clientSecret: z.string().min(32),
  encryptionKey: z.string().regex(/^[a-f0-9]{64}$/),
  auditKey: z.string().regex(/^[a-f0-9]{64}$/),
  directory: z.string().min(1),
});
export function securityConfig() {
  const config = schema.parse({
    origin: process.env.REVO_SECURITY_ORIGIN,
    issuer: process.env.REVO_OIDC_ISSUER,
    clientId: process.env.REVO_OIDC_CLIENT_ID,
    clientSecret: process.env.REVO_OIDC_CLIENT_SECRET,
    encryptionKey: process.env.REVO_ENCRYPTION_KEY,
    auditKey: process.env.REVO_AUDIT_KEY,
    directory: process.env.REVO_SECURITY_DIRECTORY || path.resolve(".local/uts2/data"),
  });
  if (config.encryptionKey === config.auditKey || new URL(config.origin).pathname !== "/") throw new Error("Invalid security configuration");
  return config;
}
