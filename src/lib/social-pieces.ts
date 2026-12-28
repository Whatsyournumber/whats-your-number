/** Piezas para redes: lectura segura de los textos y del storyboard guardados como JSON. */
export const NETWORKS = ["linkedin", "instagram"] as const;
export type Network = (typeof NETWORKS)[number];

export type Scene = { from: number; to: number; text: string; support: string; visual: string; image: string; voice: string };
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
    voice: str(s["voice"]),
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

export function parseImages(raw: unknown, fallback = ""): string[] {
  const list = Array.isArray(raw) ? raw.filter((v): v is string => typeof v === "string" && v.trim() !== "") : [];
  return list.length > 0 ? list : fallback ? [fallback] : [];
}

/** Valor para un campo datetime-local a partir de una fecha ISO, en la hora local del navegador. */
export function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function fromLocalInput(value: string): string | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/** Narración grabada del reel (un archivo de audio por pieza), guardada junto al storyboard. */
export function parseReelAudio(raw: unknown): string {
  return isRecord(raw) ? str(raw["audio"]) : "";
}
