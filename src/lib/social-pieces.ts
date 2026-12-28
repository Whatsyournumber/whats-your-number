/** Piezas para redes: lectura segura de los textos y del storyboard guardados como JSON. */
export const NETWORKS = ["linkedin", "instagram"] as const;
export type Network = (typeof NETWORKS)[number];

export type Scene = { from: number; to: number; text: string; support: string; visual: string; image: string };
export type Captions = Record<Network, string>;
export type Storyboard = Record<Network, Scene[]>;

/** Límite de caracteres del texto y cuántos se ven antes de «ver más» (aproximado). */
export const NETWORK_LIMITS: Record<Network, { max: number; fold: number }> = {
  linkedin: { max: 3000, fold: 210 },
  instagram: { max: 2200, fold: 125 },
};

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);

export function parseCaptions(raw: unknown): Captions {
  const r = isRecord(raw) ? raw : {};
  return { linkedin: str(r["linkedin"]), instagram: str(r["instagram"]) };
}

function parseScenes(raw: unknown): Scene[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(isRecord).map((s) => ({
    from: num(s["from"]),
    to: num(s["to"]),
    text: str(s["text"]),
    support: str(s["support"]),
    visual: str(s["visual"]),
    image: str(s["image"]),
  }));
}

export function parseStoryboard(raw: unknown): Storyboard {
  const r = isRecord(raw) ? raw : {};
  return { linkedin: parseScenes(r["linkedin"]), instagram: parseScenes(r["instagram"]) };
}

/** Texto visible antes de «ver más»: corta en el último espacio antes del pliegue o en el primer salto doble. */
export function foldCaption(text: string, network: Network): { head: string; folded: boolean } {
  const { fold } = NETWORK_LIMITS[network];
  const firstBreak = text.indexOf("\n\n", 60);
  const limit = firstBreak > 0 && firstBreak < fold ? firstBreak : fold;
  if (text.length <= limit) return { head: text, folded: false };
  const cut = text.lastIndexOf(" ", limit);
  return { head: text.slice(0, cut > 40 ? cut : limit).trimEnd(), folded: true };
}

export const sceneDuration = (scenes: Scene[]) => scenes.reduce((m, s) => Math.max(m, s.to), 0);
