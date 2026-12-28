import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CalendarClock, Check, ChevronLeft, ChevronRight, Copy, Film, Image as ImageIcon, Mic, Pause, Play, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Panel } from "@/components/page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/hooks/use-language";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import brandLogo from "@/assets/brand-lighthouse-clean.png.asset.json";
import {
  NETWORKS, NETWORK_LIMITS, foldCaption, fromLocalInput, parseCaptions, parseImages, parseReelAudio, parseStoryboard, sceneDuration, toLocalInput,
  type Captions, type Network, type Scene, type Storyboard,
} from "@/lib/social-pieces";

type Piece = {
  id: string; title: string; kind: string; campaign: string; image_url: string; link_url: string;
  status: string; captions: Captions; storyboard: Storyboard; images: string[]; scheduled_at: string | null; audio: string;
};
type View = "both" | Network;

const NETWORK_NAME: Record<Network, string> = { linkedin: "LinkedIn", instagram: "Instagram" };
const PAGE_NAME: Record<Network, string> = { linkedin: "What is Your Number", instagram: "whatis.your.number" };
// Marcos que imitan cada red: colores propios de LinkedIn e Instagram, no del tema de la app.
const MOCK = { bg: "#ffffff", text: "#191919", sub: "#666666", line: "#e6e6e6", link: "#0a66c2", brand: "#0b0d13" };

function Avatar({ size = 40 }: { size?: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-full" style={{ width: size, height: size, background: MOCK.brand }}>
      <img src={brandLogo.url} alt="" style={{ width: size * 0.62, height: size * 0.62, objectFit: "contain" }} />
    </span>
  );
}

function CaptionText({ text, network }: { text: string; network: Network }) {
  const [open, setOpen] = useState(false);
  const { head, folded } = foldCaption(text, network);
  return (
    <p className="whitespace-pre-wrap break-words text-[13px] leading-snug" style={{ color: MOCK.text }}>
      {network === "instagram" && <b className="mr-1">{PAGE_NAME.instagram}</b>}
      {open || !folded ? text : head}
      {folded && (
        <button type="button" onClick={() => setOpen((o) => !o)} className="ml-1 font-medium" style={{ color: MOCK.sub }}>
          {open ? "ver menos" : network === "linkedin" ? "ver más" : "más"}
        </button>
      )}
    </p>
  );
}

/** Carrusel del post: una imagen cada vez, con flechas, puntos y contador como en la red. */
function Media({ images, ratio }: { images: string[]; ratio: string }) {
  const [i, setI] = useState(0);
  const idx = Math.min(i, Math.max(0, images.length - 1));
  const src = images[idx];
  if (!src) {
    return (
      <div className="grid w-full place-items-center text-xs" style={{ aspectRatio: ratio, background: "#f0f0f0", color: MOCK.sub }}>
        Sin imagen
      </div>
    );
  }
  const arrow = "absolute top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-white";
  return (
    <div>
      <div className="relative">
        <img src={src} alt="" className="block w-full object-cover" style={{ aspectRatio: ratio }} />
        {images.length > 1 && (
          <>
            <span className="absolute right-2 top-2 rounded-full px-2 py-0.5 text-[11px] font-medium text-white" style={{ background: "rgba(0,0,0,.6)" }}>
              {idx + 1}/{images.length}
            </span>
            {idx > 0 && (
              <button type="button" aria-label="Imagen anterior" onClick={() => setI(idx - 1)} className={`${arrow} left-2`} style={{ background: "rgba(0,0,0,.55)" }}>
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}
            {idx < images.length - 1 && (
              <button type="button" aria-label="Imagen siguiente" onClick={() => setI(idx + 1)} className={`${arrow} right-2`} style={{ background: "rgba(0,0,0,.55)" }}>
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="flex justify-center gap-1 py-2">
          {images.map((_, n) => (
            <button key={n} type="button" aria-label={`Imagen ${n + 1}`} onClick={() => setI(n)} className="h-1.5 w-1.5 rounded-full"
              style={{ background: n === idx ? MOCK.link : "#c8c8c8" }} />
          ))}
        </div>
      )}
    </div>
  );
}

function LinkedInMock({ caption, when, children }: { caption: string; when: string; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[400px] overflow-hidden rounded-lg border" style={{ background: MOCK.bg, borderColor: MOCK.line }}>
      <div className="flex items-center gap-2 p-3">
        <Avatar size={44} />
        <div className="min-w-0 leading-tight">
          <div className="truncate text-sm font-semibold" style={{ color: MOCK.text }}>{PAGE_NAME.linkedin}</div>
          <div className="text-xs" style={{ color: MOCK.sub }}>Página de empresa · {when}</div>
        </div>
      </div>
      <div className="px-3 pb-2"><CaptionText text={caption} network="linkedin" /></div>
      {children}
      <div className="grid grid-cols-4 border-t px-1 py-2 text-center text-[11px] font-medium" style={{ borderColor: MOCK.line, color: MOCK.sub }}>
        <span>Recomendar</span><span>Comentar</span><span>Compartir</span><span>Enviar</span>
      </div>
    </div>
  );
}

function InstagramMock({ caption, when, children }: { caption: string; when: string; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[400px] overflow-hidden rounded-lg border" style={{ background: MOCK.bg, borderColor: MOCK.line }}>
      <div className="flex items-center gap-2 p-2.5">
        <Avatar size={32} />
        <div className="truncate text-sm font-semibold" style={{ color: MOCK.text }}>{PAGE_NAME.instagram}</div>
      </div>
      {children}
      <div className="space-y-1.5 p-3">
        <div className="flex gap-3 text-xs font-medium" style={{ color: MOCK.text }}><span>♡ Me gusta</span><span>Comentar</span><span>Enviar</span></div>
        <CaptionText text={caption} network="instagram" />
        <div className="text-[11px]" style={{ color: MOCK.sub }}>{when}</div>
      </div>
    </div>
  );
}

const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;

/** Reel como vídeo: reproducción continua con barra de tiempo, zoom suave de la imagen y texto que entra en cada escena. */
function ReelPlayer({ scenes, ratio, audio }: { scenes: Scene[]; ratio: string; audio: string }) {
  const total = sceneDuration(scenes);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setTime((prev) => {
        const next = audioRef.current ? audioRef.current.currentTime : prev + dt;
        if (next >= total) { setPlaying(false); return total; }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, total]);
  useEffect(() => { if (!playing) audioRef.current?.pause(); }, [playing]);
  const t = Math.min(time, total);
  const found = scenes.findIndex((s) => t >= s.from && t < s.to);
  const idx = found >= 0 ? found : Math.max(0, scenes.length - 1);
  const scene = scenes[idx];
  if (!scene) return <div className="grid place-items-center p-6 text-xs" style={{ aspectRatio: ratio, color: MOCK.sub }}>Sin escenas</div>;
  const within = Math.min(1, Math.max(0, (t - scene.from) / Math.max(0.1, scene.to - scene.from)));
  const seek = (sec: number) => { setTime(sec); if (audioRef.current) audioRef.current.currentTime = sec; };
  const toggle = () => {
    const el = audioRef.current;
    if (playing) { el?.pause(); setPlaying(false); return; }
    const start = t >= total ? 0 : t;
    seek(start);
    if (el) {
      void el.play().then(() => setPlaying(true)).catch(() => {
        toast.error("No se pudo reproducir la voz. Inténtalo de nuevo.");
      });
    } else setPlaying(true);
  };
  return (
    <div className="relative w-full overflow-hidden" style={{ aspectRatio: ratio, background: MOCK.brand }}>
      {scene.image && (
        <img key={idx} src={scene.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80 animate-in fade-in duration-500"
          style={{ transform: `scale(${1 + within * 0.1})` }} />
      )}
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(11,13,19,.35), rgba(11,13,19,.92))" }} />
      {audio && <audio ref={audioRef} src={audio} preload="metadata" onEnded={() => { setTime(total); setPlaying(false); }} />}
      <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-white" style={{ background: "rgba(0,0,0,.6)" }}>
        <Mic className="h-3 w-3" />{audio ? "Con voz" : "Voz por grabar"}
      </span>
      <button type="button" onClick={toggle} aria-label={playing ? "Pausar vídeo" : "Reproducir vídeo"} className="absolute inset-0 grid place-items-center">
        {!playing && (
          <span className="grid h-14 w-14 place-items-center rounded-full text-white" style={{ background: "rgba(0,0,0,.5)" }}>
            <Play className="h-6 w-6" />
          </span>
        )}
      </button>
      <div key={idx} className="pointer-events-none absolute inset-x-0 bottom-12 space-y-1 p-4 text-white animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="text-2xl font-bold leading-tight">{scene.text}</div>
        {scene.support && <div className="text-sm font-medium" style={{ color: "#37d59f" }}>{scene.support}</div>}
        {scene.voice && <div className="pt-1 text-xs leading-snug opacity-90">«{scene.voice}»</div>}
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 px-3 py-2 text-white" style={{ background: "linear-gradient(0deg, rgba(0,0,0,.7), rgba(0,0,0,0))" }}>
        <button type="button" onClick={toggle} aria-label={playing ? "Pausar" : "Reproducir"} className="grid h-7 w-7 shrink-0 place-items-center">
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
        <input type="range" aria-label="Posición del vídeo" min={0} max={total} step={0.1} value={t}
          onChange={(e) => { setPlaying(false); seek(Number(e.target.value)); }}
          className="h-1 min-w-0 flex-1 cursor-pointer" style={{ accentColor: "#37d59f" }} />
        <span className="shrink-0 text-[11px] tabular-nums">{clock(t)} / {clock(total)}</span>
      </div>
    </div>
  );
}

const REEL_RATIO: Record<Network, string> = { linkedin: "4 / 5", instagram: "9 / 16" };

function StoryboardEditor({ scenes, onChange }: { scenes: Scene[]; onChange: (s: Scene[]) => void }) {
  const t = useT();
  const set = (n: number, patch: Partial<Scene>) => onChange(scenes.map((s, k) => (k === n ? { ...s, ...patch } : s)));
  return (
    <div className="space-y-2">
      <div className="grid gap-2">
        {scenes.map((s, n) => (
          <div key={n} className="space-y-2 rounded-lg border border-border bg-card p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase text-muted-foreground">{t("Escena", "Scene")} {n + 1}</span>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Input type="number" aria-label={t("Inicio (s)", "Start (s)")} value={s.from} onChange={(e) => set(n, { from: Number(e.target.value) || 0 })} className="h-7 w-14 px-2 text-xs" />
                –
                <Input type="number" aria-label={t("Fin (s)", "End (s)")} value={s.to} onChange={(e) => set(n, { to: Number(e.target.value) || 0 })} className="h-7 w-14 px-2 text-xs" />
                s
                <Button variant="ghost" size="icon" className="h-7 w-7" aria-label={t("Quitar escena", "Remove scene")} onClick={() => onChange(scenes.filter((_, k) => k !== n))}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
            <div className="grid gap-2">
            <Input aria-label={t("Texto en pantalla", "On-screen text")} placeholder={t("Texto en pantalla", "On-screen text")} value={s.text} onChange={(e) => set(n, { text: e.target.value })} className="h-8 text-sm font-medium" />
            <Input aria-label={t("Texto de apoyo", "Supporting text")} placeholder={t("Texto de apoyo", "Supporting text")} value={s.support} onChange={(e) => set(n, { support: e.target.value })} className="h-8 text-sm" />
            </div>
            <Textarea aria-label={t("Voz (narración)", "Voice (narration)")} placeholder={t("Voz (narración)", "Voice (narration)")} value={s.voice} onChange={(e) => set(n, { voice: e.target.value })} rows={2} className="text-sm" />
            <Textarea aria-label={t("Qué se ve", "Visual")} placeholder={t("Qué se ve", "Visual")} value={s.visual} onChange={(e) => set(n, { visual: e.target.value })} rows={2} className="text-xs" />
          </div>
        ))}
      </div>
      <Button variant="outline" size="sm" onClick={() => {
        const start = sceneDuration(scenes);
        onChange([...scenes, { from: start, to: start + 4, text: "", support: "", visual: "", image: "", voice: "" }]);
      }}>
        <Plus className="mr-1 h-4 w-4" />{t("Añadir escena", "Add scene")}
      </Button>
    </div>
  );
}

const STATUS_LABEL: Record<string, [string, string]> = {
  draft: ["Borrador", "Draft"], approved: ["Aprobada", "Approved"], published: ["Publicada", "Published"],
};

/** Redes: vista previa de cada post por red social y storyboard de los reels, con aprobación. */
export function AdminSocial() {
  const t = useT();
  const qc = useQueryClient();
  const { data: pieces = [], isLoading } = useQuery({
    queryKey: ["admin-social-pieces"],
    queryFn: async (): Promise<Piece[]> => {
      const { data, error } = await supabase.from("social_pieces")
        .select("id,title,kind,campaign,image_url,link_url,status,captions,storyboard,images,scheduled_at")
        .order("sort_order").order("created_at").order("id");
      if (error) throw error;
      return (data ?? []).map((r) => ({ ...r, captions: parseCaptions(r.captions), storyboard: parseStoryboard(r.storyboard), images: parseImages(r.images, r.image_url), audio: parseReelAudio(r.storyboard) }));
    },
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Piece | null>(null);
  const [view, setView] = useState<View>("both");
  const selected = pieces.find((p) => p.id === selectedId) ?? pieces[0] ?? null;
  useEffect(() => { setDraft(selected); }, [selected]);

  const refresh = () => qc.invalidateQueries({ queryKey: ["admin-social-pieces"] });
  const save = useMutation({
    mutationFn: async (p: Piece & { nextStatus?: string }) => {
      const { error } = await supabase.from("social_pieces").update({
        title: p.title, image_url: p.images[0] ?? "", images: p.images as unknown as NonNullable<Json>, scheduled_at: p.scheduled_at,
        link_url: p.link_url, status: p.nextStatus ?? p.status,
        captions: p.captions as unknown as NonNullable<Json>, storyboard: { ...p.storyboard, audio: p.audio } as unknown as NonNullable<Json>,
      }).eq("id", p.id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success(t("Guardado", "Saved")); void refresh(); },
    onError: () => toast.error(t("No se pudo guardar", "Could not save")),
  });
  const create = useMutation({
    mutationFn: async (kind: "post" | "reel") => {
      const { data, error } = await supabase.from("social_pieces")
        .insert({ title: kind === "post" ? t("Nuevo post", "New post") : t("Nuevo reel", "New reel"), kind, sort_order: pieces.length + 1 })
        .select("id").single();
      if (error) throw error;
      return data.id;
    },
    onSuccess: (id) => { setSelectedId(id); void refresh(); },
    onError: () => toast.error(t("No se pudo crear", "Could not create")),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("social_pieces").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { setSelectedId(null); void refresh(); },
    onError: () => toast.error(t("No se pudo eliminar", "Could not delete")),
  });

  const whenLabel = (iso: string | null) =>
    iso
      ? new Date(iso).toLocaleString(t("es-ES", "en-GB"), { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
      : t("Sin fecha", "No date");
  const shown = view === "both" ? NETWORKS : [view];
  const dirty = !!draft && !!selected && JSON.stringify(draft) !== JSON.stringify(selected);
  const copy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    toast.success(t("Texto copiado", "Text copied"));
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
      <Panel title={t("Piezas", "Pieces")} description={t("Posts y reels por aprobar", "Posts and reels to approve")}>
        <div className="space-y-1">
          {isLoading && <p className="text-sm text-muted-foreground">{t("Cargando", "Loading")}</p>}
          {pieces.map((p) => (
            <button key={p.id} type="button" onClick={() => setSelectedId(p.id)}
              className={`flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm transition-colors hover:bg-muted ${selected?.id === p.id ? "bg-muted" : ""}`}>
              {p.kind === "reel" ? <Film className="h-4 w-4 shrink-0 text-primary" /> : <ImageIcon className="h-4 w-4 shrink-0 text-primary" />}
              <span className="min-w-0 flex-1">
                <span className="block leading-snug">{p.title}</span>
                <span className="block text-xs text-muted-foreground">{t(...(STATUS_LABEL[p.status] ?? STATUS_LABEL["draft"]!))} · {whenLabel(p.scheduled_at)}</span>
              </span>
              {p.status !== "draft" && <Check className="h-4 w-4 shrink-0 text-primary" />}
            </button>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <Button variant="outline" size="sm" className="flex-1" onClick={() => create.mutate("post")}><Plus className="mr-1 h-4 w-4" />Post</Button>
          <Button variant="outline" size="sm" className="flex-1" onClick={() => create.mutate("reel")}><Plus className="mr-1 h-4 w-4" />Reel</Button>
        </div>
      </Panel>

      {draft && selected ? (
        <div className="min-w-0 space-y-4">
          <Panel
            title={draft.kind === "reel" ? t("Vista previa del reel", "Reel preview") : t("Vista previa del post", "Post preview")}
            description={t("Simulación aproximada; el aspecto final depende de cada red", "Approximate simulation; the final look depends on each network")}
            actions={<Badge variant={selected.status === "draft" ? "secondary" : "default"}>{t(...(STATUS_LABEL[selected.status] ?? STATUS_LABEL["draft"]!))}</Badge>}
          >
            <div className="mb-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
              <Input aria-label={t("Título", "Title")} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
              <div className="flex gap-1 rounded-md bg-muted p-1">
                {(["both", ...NETWORKS] as View[]).map((v) => (
                  <button key={v} type="button" onClick={() => setView(v)}
                    className={`rounded px-3 py-1 text-sm ${view === v ? "bg-background font-medium shadow-xs" : "text-muted-foreground"}`}>
                    {v === "both" ? t("Ambas", "Both") : NETWORK_NAME[v]}
                  </button>
                ))}
              </div>
            </div>
            <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card px-3 py-2">
              <CalendarClock className="h-4 w-4 shrink-0 text-primary" />
              <label htmlFor="social-when" className="text-sm font-medium">{t("Fecha y hora de publicación", "Publish date and time")}</label>
              <Input id="social-when" type="datetime-local" className="h-8 w-auto" value={toLocalInput(draft.scheduled_at)}
                onChange={(e) => setDraft({ ...draft, scheduled_at: fromLocalInput(e.target.value) })} />
              <span className="text-sm text-muted-foreground">{whenLabel(draft.scheduled_at)}</span>
            </div>
            <div className={`grid gap-6 ${shown.length > 1 ? "xl:grid-cols-2" : ""}`}>
              {shown.map((n) => {
                const caption = draft.captions[n];
                const { max } = NETWORK_LIMITS[n];
                const scenes = draft.storyboard[n];
                const media = draft.kind === "reel"
                  ? <ReelPlayer scenes={scenes} ratio={REEL_RATIO[n]} audio={draft.audio} />
                  : <Media images={draft.images} ratio="4 / 5" />;
                return (
                  <section key={n} className="min-w-0 space-y-3" aria-label={NETWORK_NAME[n]}>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-sm font-semibold">{NETWORK_NAME[n]}</h3>
                      {draft.kind === "reel" && (
                        <span className="text-xs text-muted-foreground">{scenes.length} {t("escenas", "scenes")} · {sceneDuration(scenes)} s · {REEL_RATIO[n].replace(" / ", ":")}</span>
                      )}
                    </div>
                    <div className="rounded-xl bg-muted/40 p-3">
                      {n === "linkedin" ? <LinkedInMock caption={caption} when={whenLabel(draft.scheduled_at)}>{media}</LinkedInMock> : <InstagramMock caption={caption} when={whenLabel(draft.scheduled_at)}>{media}</InstagramMock>}
                    </div>
                    <div className="space-y-1">
                      <Textarea aria-label={`${t("Texto para", "Text for")} ${NETWORK_NAME[n]}`} rows={8} value={caption}
                        onChange={(e) => setDraft({ ...draft, captions: { ...draft.captions, [n]: e.target.value } })} />
                      <div className="flex items-center justify-between text-xs">
                        <span className={caption.length > max ? "text-destructive" : "text-muted-foreground"}>
                          {caption.length} / {max} {t("caracteres", "characters")}
                        </span>
                        <Button variant="ghost" size="sm" className="h-7" onClick={() => void copy(caption)}><Copy className="mr-1 h-3.5 w-3.5" />{t("Copiar", "Copy")}</Button>
                      </div>
                    </div>
                    {draft.kind === "reel" && (
                      <details className="rounded-lg border border-border">
                        <summary className="cursor-pointer px-3 py-2 text-sm font-medium">{t("Editar escenas del vídeo", "Edit video scenes")}</summary>
                        <div className="p-3 pt-0">
                          <StoryboardEditor scenes={scenes} onChange={(s) => setDraft({ ...draft, storyboard: { ...draft.storyboard, [n]: s } })} />
                        </div>
                      </details>
                    )}
                  </section>
                );
              })}
            </div>
          </Panel>

          <div className="flex flex-wrap items-center gap-2">
            <Button disabled={!dirty || save.isPending} onClick={() => save.mutate(draft)}>{t("Guardar cambios", "Save changes")}</Button>
            {selected.status === "draft" ? (
              <Button variant="outline" disabled={save.isPending} onClick={() => save.mutate({ ...draft, nextStatus: "approved" })}>
                <Check className="mr-1 h-4 w-4" />{t("Aprobar pieza", "Approve piece")}
              </Button>
            ) : (
              <Button variant="outline" disabled={save.isPending} onClick={() => save.mutate({ ...draft, nextStatus: "draft" })}>
                {t("Volver a borrador", "Back to draft")}
              </Button>
            )}
            <Button variant="ghost" className="ml-auto text-destructive" disabled={remove.isPending}
              onClick={() => { if (window.confirm(t("¿Eliminar esta pieza?", "Delete this piece?"))) remove.mutate(selected.id); }}>
              <Trash2 className="mr-1 h-4 w-4" />{t("Eliminar", "Delete")}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            {t("Aprobar no publica nada: solo marca la pieza como lista para programarla.", "Approving does not publish anything: it only marks the piece as ready to schedule.")}
          </p>
        </div>
      ) : (
        !isLoading && <Panel title={t("Sin piezas", "No pieces")}><p className="text-sm text-muted-foreground">{t("Crea un post o un reel para empezar.", "Create a post or a reel to get started.")}</p></Panel>
      )}
    </div>
  );
}
