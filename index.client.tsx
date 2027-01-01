import { settingsRpc } from "@getpaseo/plugin";
import type { PluginClientContext } from "@getpaseo/plugin/client";
import { activate } from "./client/hueframe.js";
import { makeSettings } from "./client/settings";
import { colorSettings, colorsWatch } from "./shared/colors";

export default function contribute(client: PluginClientContext) {
  // Phone apps have no document to draw on. Paseo requires a cleanup function either way.
  if (typeof document === "undefined" || typeof window === "undefined") return () => {};
  return activate(client, makeSettings, { rpc: settingsRpc(colorSettings.id), watch: colorsWatch });
}
