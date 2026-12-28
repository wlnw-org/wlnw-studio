import { invoke } from "@tauri-apps/api/core";
import { t } from "./i18n";

export interface Deployment { id: number; name: string; folder: string; serial: string | null; model: string | null; lat: number | null; lon: number | null; tz_offset_min: number; tz_known: boolean; files: number; done: number; hours: number; models: string[]; perch_region: boolean; images: number; videos: number; country: string | null; admin1: string | null }
export interface Progress { jobs_done: number; jobs_total: number; current_model: string | null; files_done: number; files_total: number; hours_done: number; bytes_done: number; bytes_total: number; detections: number; speed_x: number; eta_s: number | null; current: string | null; errors: number; images_done: number; images_total: number; images_per_s: number; videos_done: number; videos_total: number }
export interface DatasetInfo { title: string; institution: string | null; people: string[]; license: string; description: string | null; contact_email: string | null }
export interface ModelInfo { id: string; name: string; version: string; licence: string; licence_url: string; citation: string; sample_rate: number; window: number; embeds: boolean; location_filter: boolean; speed_x: number }
export interface WncInfo { trained_at: string; classes: [string, string, number, number | null][] }
export interface Summary { path: string; name: string; deployments: Deployment[]; progress: Progress; running: boolean; dataset: DatasetInfo; models: ModelInfo[]; model_errors: string[]; chosen: string[]; wnc: WncInfo | null; space: { needed: number; free: number | null; enough: boolean }; images: ImageCounts | null; videos: VideoCounts | null }
export interface Similar { window_id: number; file_id: number; path: string; start_s: number; end_s: number; similarity: number; site: string }
export interface TrainReport { classes: [string, string, number, number, number | null][]; skipped: [string, number][]; detections: number }
export interface ReviewProgress { answers: number; today: number; streak_days: number; species_fitted: number; species_checkable: number; removed: number; recovered: number }
export interface SpeciesRow { label: number; model: string; scientific: string; common: string; detections: number; kept: number; reviewed: number; yes: number; no: number; threshold: number; threshold_source: string; precision: number | null; max_conf: number }
export interface Detection { id: number; file_id: number; path: string; deployment_id: number; start_s: number; end_s: number; label: number; scientific: string; common: string; model: string; confidence: number; detection_score?: number | null; in_range: boolean; utc: string | null; lat: number | null; lon: number | null; site: string; verdict: string | null }
export interface Clip { wav: string; spec: string; width: number; height: number; offset_s: number; window_s: number; total_s: number; max_khz: number; playback: number; slowed: number }
export interface ScanReport { found: number; added: number; without_time: number; deployments: number; images_found: number; images_added: number; images_without_time: number; videos_found: number; videos_added: number }
export interface VideoCounts { total: number; unread: number; with_sound: number; seconds: number; ffmpeg: boolean; frames_per_s: number; clip_max_s: number }
export interface FfmpegInfo { installed: boolean; path: string | null; download: { version: string; size: number; by: string } | null; downloading: boolean }
export interface ImageCounts { total: number; done: number; failed: number; animals: number; people: number; vehicles: number; empty: number; boxes: number }
export interface ImageSpeciesRow { label: number; model: string; scientific: string; common: string; boxes: number; images: number; kept: number; reviewed: number; yes: number; no: number; threshold: number; threshold_source: string; precision: number | null; max_score: number }
export interface ImageBox { id: number; model: string; kind: "animal" | "human" | "vehicle" | "blank" | "unknown"; category: string; conf: number; bbox: [number, number, number, number]; species: number | null; scientific: string; common: string; score: number; source: string; verdict: string | null; top: [string, number][] }
export interface ImageItem { id: number; path: string; deployment_id: number; site: string; taken_local: string | null; utc: string | null; width: number | null; height: number | null; lat: number | null; lon: number | null; boxes: ImageBox[]; focus: number | null; video: VideoRef | null }
export interface VideoRef { video_id: number; file: string; start_s: number; end_s: number; frame_s: number | null; fps: number | null; clip: string | null }
export interface ImageQuery { species?: number | null; model?: string | null; show?: string | null; offset?: number; limit?: number }
export interface PublishReport { sent: number; added: number; duplicates: number; left_out: number; status: string | null; no_place_or_time: number; from_base: number; protected: number; details_error: string | null }

export interface ImportReport { rows: number; matched: number; added: number; unmatched: number; unmatched_examples: string[]; no_species: number; unknown_names: string[]; tables: number; model: string }
export interface LiveReport { station: string; kind: string; key: string; from: string; to: string; rows: number; added: number; already: number; no_clip: number; no_species: number; model: string }
export interface LiveStation { key: string; kind: "base" | "birdnet-go"; name: string; address: string; api: string; lat: number | null; lon: number | null; last: string | null; imported_at: string | null; folder: string | null; moved: string | null }
/** A Base's own health report, read over the local network. reachable false: not on this network (or off). */
export interface LiveHealth { reachable: boolean; temperature_c: number | null; uptime_s: number | null; free_mb: number | null; total_mb: number | null; pending: number | null; last_upload: string | null; battery_percent: number | null; error: string | null }
export interface LoadReport { reviewer: string; answers: number; matched: number; unmatched: number }
export interface SpeciesAgreement { scientific: string; common: string; both: number; yes_no: number; yy: number; yn: number; ny: number; nn: number; percent: number | null; kappa: number | null; percent_low: number | null; percent_high: number | null; kappa_low: number | null; kappa_high: number | null }
export interface Disagreement extends Detection { other: string }
export interface AgreementReport { reviewers: string[]; reviewer: string | null; overall: SpeciesAgreement; species: SpeciesAgreement[]; disagreements: Disagreement[]; settled: number }

export interface CatalogItem { id: string; name: string; description: string; licence: string; licence_url: string; downloadable: boolean; note: string; installed: boolean; downloading: boolean; size: number }
export interface DownloadEvent { id: string; done: number; total: number; finished: boolean; error: string | null }

export interface ModelStatus { model: string; status: "done" | "error" | "todo"; error: string | null; processed_at: string | null }
export type FileStatus = "done" | "partial" | "todo" | "failed" | "none";
export interface FileRow { id: number; path: string; deployment_id: number; recorder: string; start_local: string | null; bytes: number; duration_s: number | null; status: FileStatus; models: ModelStatus[]; detections: number }
export interface FileCounts { all: number; done: number; partial: number; todo: number; failed: number; none: number }
export interface FilePage { rows: FileRow[]; total: number; counts: FileCounts }
export interface FileQuery { status?: string | null; deployment?: number | null; search?: string | null; offset?: number; limit?: number }
export interface RemoveTarget { deployments?: number[]; files?: number[]; stations?: string[] }
export interface RemoveCounts { recorders: number; recordings: number; images: number; detections: number; reviews: number; clips: number }
export interface HistoryEntry { id: number; kind: string; started_at: string; finished_at: string | null; status: string; summary: string; detail: Record<string, unknown> | null }

export type OnlineStatus = "known" | "unusual" | "few" | "unknown";
export interface OnlineArrival { region: string | null; week: string; low: string | null; high: string | null; support: number }
export interface SpeciesInfo { status: OnlineStatus; records: number | null; group: string | null; arrival: OnlineArrival | null; title: string | null; line: string | null; image: string | null; credit: string | null; url: string }
export interface Around { deployment_id: number; species: number | null; more: boolean; areas: { name: string; kind: string | null; km: number }[] }

/** A model's makers, licence and citation (crates/engine/src/credits.rs). */
export interface Credit { id: string; name: string; by: string; licence: string; licence_url: string; citation: string; paper_url: string; source_url: string; note: string }

export const api = {
  credits: () => invoke<Credit[]>("credits"),
  onlineEnabled: () => invoke<boolean>("online_enabled"),
  setOnlineEnabled: (on: boolean) => invoke<void>("set_online_enabled", { on }),
  onlinePrefetch: () => invoke<void>("online_prefetch"),
  shareStatus: () => invoke<{ enabled: boolean; has_key: boolean; shared: number; pending: number }>("share_status"),
  setShare: (on: boolean, newKey?: string) => invoke<void>("set_share", { on, newKey }),
  shareNow: () => invoke<void>("share_now"),
  shareDelete: () => invoke<number>("share_delete"),
  onlineFlags: () => invoke<Record<string, OnlineStatus>>("online_flags"),
  onlineSpecies: (scientific: string, model: string, deployment: number) => invoke<SpeciesInfo | null>("online_species", { scientific, model, deployment }),
  onlineAround: () => invoke<Around[]>("online_around"),
  listFiles: (query: FileQuery) => invoke<FilePage>("list_files", { query }),
  exportFileList: (query: FileQuery, out: string) => invoke<number>("export_file_list", { query, out }),
  retryFailed: (file: number | null) => invoke<number>("retry_failed", { file }),
  history: () => invoke<HistoryEntry[]>("history_list"),
  modelCatalog: () => invoke<CatalogItem[]>("model_catalog"),
  downloadModel: (id: string) => invoke<void>("download_model", { id }),
  cancelDownload: () => invoke<void>("cancel_download"),
  setVideoRate: (perS: number) => invoke<boolean>("set_video_rate", { perS }),
  setClipLength: (seconds: number) => invoke<boolean>("set_clip_length", { seconds }),
  ffmpegInfo: () => invoke<FfmpegInfo>("ffmpeg_info"),
  downloadFfmpeg: () => invoke<void>("download_ffmpeg"),
  addModelsFolder: (folder: string) => invoke<string[]>("add_models_folder", { folder }),
  openProject: (file: string) => invoke<void>("open_project", { file }),
  summary: () => invoke<Summary>("summary"),
  scanFolder: (folder: string) => invoke<ScanReport>("scan_folder", { folder }),
  updateDeployment: (id: number, name: string, lat: number | null, lon: number | null, tzHours: number) => invoke<void>("update_deployment", { id, name, lat, lon, tzHours }),
  setSetting: (key: string, value: string) => invoke<void>("set_setting", { key, value }),
  publishedDataset: () => invoke<string | null>("published_dataset"),
  startRun: () => invoke<void>("start_run"),
  stopRun: () => invoke<void>("stop_run"),
  species: () => invoke<SpeciesRow[]>("species"),
  reviewProgress: () => invoke<ReviewProgress>("review_progress"),
  reviewQueue: (label: number, model: string, n: number) => invoke<Detection[]>("review_queue", { label, model, n }),
  clip: (file: string, startS: number, endS: number, model?: string) => invoke<Clip>("clip", { file, startS, endS, model: model ?? null }),
  nameSound: (detection: number, scientific: string, common: string, present: boolean) => invoke<boolean>("name_sound", { detection, scientific, common, present }),
  similar: (detection: number, scientific: string, n: number) => invoke<{ seeds: number; windows: Similar[] }>("similar", { detection, scientific, n }),
  labelWindow: (window: number, scientific: string, common: string, present: boolean) => invoke<void>("label_window", { window, scientific, common, present }),
  trainWnc: () => invoke<TrainReport>("train_wnc"),
  wncExport: (out: string) => invoke<void>("wnc_export", { out }),
  wncImport: (file: string) => invoke<number>("wnc_import", { file }),
  setVerdict: (detection: number, verdict: string | null) => invoke<void>("set_verdict", { detection, verdict }),
  exportTo: (format: string, out: string, from: string | null = null, to: string | null = null) => invoke<number>("export_to", { format, out, from, to }),
  recordingDays: () => invoke<[string, string] | null>("recording_days"),
  importResults: (path: string) => invoke<ImportReport>("import_results", { path }),
  liveImport: (address: string, from: string, to: string) => invoke<LiveReport>("live_import", { address, from, to }),
  liveRefresh: (key: string) => invoke<LiveReport>("live_refresh", { key }),
  liveStations: () => invoke<LiveStation[]>("live_stations"),
  liveHealth: (key: string) => invoke<LiveHealth>("live_health", { key }),
  removePreview: (target: RemoveTarget) => invoke<RemoveCounts>("remove_preview", { target }),
  removeFromProject: (target: RemoveTarget) => invoke<RemoveCounts>("remove_from_project", { target }),
  answersExport: (out: string, reviewer: string | null) => invoke<number>("answers_export", { out, reviewer }),
  answersLoad: (file: string) => invoke<LoadReport>("answers_load", { file }),
  agreementReport: (reviewer: string | null) => invoke<AgreementReport>("agreement_report", { reviewer }),
  agreementTable: (reviewer: string | null, out: string) => invoke<number>("agreement_table", { reviewer, out }),
  agreementSettle: (reviewer: string, detection: number, verdict: string) => invoke<void>("agreement_settle", { reviewer, detection, verdict }),
  reviewerName: () => invoke<string | null>("reviewer_name"),
  publishTo: (dataset: string, key: string, submit: boolean) => invoke<PublishReport>("publish_to", { dataset, key, submit }),
  setDeploymentCountry: (id: number, country: string | null, admin1: string | null) => invoke<boolean>("set_deployment_country", { id, country, admin1 }),
  imageSpecies: () => invoke<ImageSpeciesRow[]>("image_species"),
  imageQueue: (query: ImageQuery) => invoke<ImageItem[]>("image_queue", { query }),
  imageFilters: () => invoke<Record<string, number>>("image_filters"),
  setImageVerdict: (boxId: number, verdict: string | null) => invoke<void>("set_image_verdict", { boxId, verdict }),
  imageThumb: (file: string, max: number) => invoke<string>("image_thumb", { file, max }),
  videoClip: (file: string) => invoke<ArrayBuffer>("video_clip", { file }),
};

/** A playable URL for a base64 WAV. A blob URL rather than a long data: URL, which WebKitGTK on Linux handles badly.
 * Call URL.revokeObjectURL on it when done. */
export function wavUrl(b64: string): string {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let k = 0; k < bin.length; k++) bytes[k] = bin.charCodeAt(k);
  return URL.createObjectURL(new Blob([bytes], { type: "audio/wav" }));
}

export const fmtHours = (h: number) => (h < 1 ? `${Math.round(h * 60)} min` : `${h.toFixed(h < 10 ? 1 : 0)} h`);
export const fmtBytes = (b: number) => (b > 1e12 ? `${(b / 1e12).toFixed(2)} TB` : b > 1e9 ? `${(b / 1e9).toFixed(1)} GB` : `${Math.round(b / 1e6)} MB`);
export const fmtDuration = (s: number) => (s < 90 ? `${Math.round(s)} s` : s < 5400 ? `${Math.round(s / 60)} min` : `${(s / 3600).toFixed(1)} h`);

export const MODEL_NAMES: Record<string, string> = {
  "birdnet-2.4": "BirdNET", "perch-2.0": "Perch", wnc: "Wildlife Network Classifier", "speciesnet-4.0.3a": "SpeciesNet",
  "import:birdnet-analyzer": "BirdNET-Analyzer (imported)", "import:birdnet-pi": "BirdNET-Pi or Go (imported)", "import:kaleidoscope": "Kaleidoscope (imported)", "import:raven": "Raven Pro (imported)",
  "import:live-station": "Live station (imported)",
};
export const modelName = (id: string) => (MODEL_NAMES[id] ? t(MODEL_NAMES[id]) : id);
/** Results imported from another tool: no audio was processed in Studio, so there are no embeddings to search. */
export const isImported = (id: string) => id.startsWith("import:");
const TAGS: Record<string, string> = { wnc: "WN Classifier", "import:birdnet-analyzer": "BirdNET-Analyzer", "import:birdnet-pi": "BirdNET-Pi/Go", "import:kaleidoscope": "Kaleidoscope", "import:raven": "Raven Pro", "import:live-station": "Live station" };
/** Deployments made by importing from a live station (crates/engine/src/live.rs). */
export const isLive = (d: { folder: string }) => d.folder.startsWith("live:");
export const modelTag = (id: string) => TAGS[id] ?? modelName(id);

/** SQLite's UTC "YYYY-MM-DD HH:MM:SS" as local date and time. */
export const fmtWhen = (utc: string | null) => {
  if (!utc) return "";
  const d = new Date(utc.replace(" ", "T") + "Z");
  return isNaN(d.getTime()) ? utc : d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
};
