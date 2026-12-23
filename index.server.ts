import type { PluginServerContext } from "@getpaseo/plugin/server";
import { colorSettings, colorsWatch } from "./shared/colors";

export default function contribute(server: PluginServerContext) {
  const settings = server.registerSettings(colorSettings);
  server.handle(colorsWatch, async (_input, { push }) => {
    const send = (state: Awaited<ReturnType<typeof settings.read>>) => {
      if (state.status !== "ready") return;
      push(state.values).catch((error) => console.error("Cannot send colors", error));
    };
    // Subscribe before reading so a save in between is not missed.
    const stop = settings.subscribe(send);
    try {
      const current = await settings.read();
      if (current.status !== "ready") throw new Error(current.error);
      send(current);
    } catch (error) {
      stop();
      throw error;
    }
    return stop;
  });
  return () => {};
}
