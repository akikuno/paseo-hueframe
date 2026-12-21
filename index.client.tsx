import type { PluginClientContext } from "@getpaseo/plugin/client";
import { activate } from "./client/hueframe.js";
import { makeSettings } from "./client/settings";

export default function contribute(client: PluginClientContext) {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  return activate(client, makeSettings);
}
