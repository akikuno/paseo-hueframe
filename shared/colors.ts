import { defineSettings, defineSubscription } from "@getpaseo/plugin";
import { z } from "zod";

const percent = z.number().int().min(0).max(100);
const colorSchema = z.object({
  color: z.string().regex(/^#[0-9a-f]{6}$/i),
  mode: z.enum(["border", "top", "bottom", "both"]),
  width: z.number().int().min(1).max(12),
  opacity: percent,
  inactive: percent,
});

const documentSchema = z.object({
  // Identifies this saved document. Reinstalling the plugin starts a new one.
  id: z.string().default(""),
  // Keyed by JSON.stringify([scope, workspace or project ID]). null records a reset,
  // so a device that connects later does not bring the old color back.
  colors: z.record(z.string(), colorSchema.nullable()).default({}),
});

export const colorSettings = defineSettings({
  id: "colors",
  scope: "host",
  version: 1,
  schema: documentSchema,
});

export const colorsWatch = defineSubscription({
  name: "colors.watch",
  input: z.object({}),
  event: documentSchema,
});
