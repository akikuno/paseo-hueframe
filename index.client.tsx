import type { PluginClientContext } from "@getpaseo/plugin/client";
import { activate } from "./peacock";

export default function contribute(client: PluginClientContext) {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  return activate(client);
}
