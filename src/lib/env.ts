import { z } from "zod";

const optionalValue = <Schema extends z.ZodType>(schema: Schema) =>
  z.preprocess((value) => (value === "" ? undefined : value), schema.optional());

const envSchema = z
  .object({
    DATABASE_URL: z.url(),
    RESEND_API_KEY: optionalValue(z.string()),
    CONTACT_FROM_EMAIL: optionalValue(z.email()),
  })
  .refine((values) => !values.RESEND_API_KEY || values.CONTACT_FROM_EMAIL, {
    path: ["CONTACT_FROM_EMAIL"],
    message: "Required RESEND_API_KEY to be set",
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
};
