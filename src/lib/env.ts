import { z } from "zod";

const optionalValue = <Schema extends z.ZodType>(schema: Schema) =>
  z.preprocess((value) => (value === "" ? undefined : value), schema.optional());

const PRODUCTION_REQUIRED_VALUES = ["BLOB_READ_WRITE_TOKEN", "RESEND_API_KEY", "CONTACT_FROM_EMAIL"] as const;

const LOCAL_ORIGIN = "http://localhost:3000";

const envSchema = z
  .object({
    DATABASE_URL: z.url(),
    RESEND_API_KEY: optionalValue(z.string()),
    CONTACT_FROM_EMAIL: optionalValue(z.email()),
    SITE_URL: optionalValue(z.url()),
    BLOB_READ_WRITE_TOKEN: optionalValue(z.string()),
    WEBMCP_ORIGIN_TRIAL_TOKEN: optionalValue(z.string()),
    VERCEL_ENV: optionalValue(z.string()),
    VERCEL_PROJECT_PRODUCTION_URL: optionalValue(z.string()),
  })
  .refine((values) => !values.RESEND_API_KEY || values.CONTACT_FROM_EMAIL, {
    path: ["CONTACT_FROM_EMAIL"],
    message: "Required RESEND_API_KEY to be set",
  })
  .superRefine((values, context) => {
    if (values.VERCEL_ENV !== "production") {
      return;
    }
    for (const name of PRODUCTION_REQUIRED_VALUES) {
      if (!values[name]) {
        context.addIssue({ code: "custom", path: [name], message: "Required in production" });
      }
    }
  });

let parsedEnv: z.infer<typeof envSchema> | undefined;

function readEnv() {
  if (!parsedEnv) {
    const result = envSchema.safeParse(process.env);
    if (!result.success) {
      throw new Error(`Invalid environment:\n${z.prettifyError(result.error)}`);
    }
    parsedEnv = result.data;
  }
  return parsedEnv;
}

export const env = {
  get isDevelopment() {
    return process.env.NODE_ENV === "development";
  },
  get isProduction() {
    return process.env.NODE_ENV === "production";
  },
  get isVercelDeployment() {
    return Boolean(readEnv().VERCEL_ENV);
  },
  get databaseUrl() {
    return readEnv().DATABASE_URL;
  },
  get payloadSecret() {
    return process.env.PAYLOAD_SECRET ?? "";
  },
  get resendApiKey() {
    return readEnv().RESEND_API_KEY;
  },
  get contactFromEmail() {
    return readEnv().CONTACT_FROM_EMAIL;
  },
  get blobReadWriteToken() {
    return readEnv().BLOB_READ_WRITE_TOKEN;
  },
  get webMcpOriginTrialToken() {
    return readEnv().WEBMCP_ORIGIN_TRIAL_TOKEN;
  },
  get siteOrigin() {
    const { SITE_URL, VERCEL_PROJECT_PRODUCTION_URL } = readEnv();
    const origin = SITE_URL ?? (VERCEL_PROJECT_PRODUCTION_URL && `https://${VERCEL_PROJECT_PRODUCTION_URL}`);
    return origin ? new URL(origin).origin : LOCAL_ORIGIN;
  },
};
