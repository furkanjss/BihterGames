import { config as loadEnv } from "dotenv";
import { z } from "zod";

loadEnv();

const envSchema = z.object({
  ASSISTANT_NAME: z.string().default("Bihter Assistant"),
  ASSISTANT_PHONE: z.string().min(8),
  ASSISTANT_TIMEZONE: z.string().default("Europe/Istanbul"),
  WA_SESSION_PATH: z.string().default(".wwebjs_auth"),
  WA_HEADLESS: z
    .string()
    .optional()
    .transform((value) => value !== "false"),
  PLAN_HOUR: z.coerce.number().min(0).max(23).default(8),
  EVENING_REPORT_HOUR: z.coerce.number().min(0).max(23).default(22),
  HEALTH_PORT: z.coerce.number().default(8080)
});

export const env = envSchema.parse(process.env);
