import { z } from "zod";

const pubkeys = z.array(z.string().regex(/^[0-9a-f]{64}$/));

const relaySettingSchema = z.object({
  url: z.string(),
  read: z.boolean(),
  write: z.boolean(),
});

const subscriptionSchema = z.object({
  pubkey: z.string().regex(/^[0-9a-f]{64}$/),
  trusted: pubkeys,
  muted: pubkeys,
  fetchedAt: z.number().nullable(),
});

// Every field has a default so settings saved by older versions still load.
export const preferencesSchema = z.object({
  trusted: pubkeys.default([]),
  muted: pubkeys.default([]),
  subscriptions: z.array(subscriptionSchema).default([]),
  /** null: use the build's default relays. */
  relays: z.array(relaySettingSchema).nullable().default(null),
  publishLists: z.boolean().default(false),
  reduceMotion: z.boolean().default(false),
  smoothCursor: z.boolean().default(false),
});

export type Preferences = z.infer<typeof preferencesSchema>;
export type RelaySetting = z.infer<typeof relaySettingSchema>;
export type Subscription = z.infer<typeof subscriptionSchema>;

export const DEFAULT_PREFERENCES: Preferences = preferencesSchema.parse({});
