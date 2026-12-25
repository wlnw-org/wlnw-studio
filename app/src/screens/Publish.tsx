import { useEffect, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { openUrl } from "@tauri-apps/plugin-opener";
import { open, save } from "@tauri-apps/plugin-dialog";
import { api, type DatasetInfo, type PublishReport, type Summary } from "../api";
import { useT } from "../i18n";
import { shortPath } from "../paths";

/** Results made by BirdNET, or imported from BirdNET-Analyzer, BirdNET-Pi or BirdNET-Go. */
const isBirdnet = (model: string) => model.startsWith("birdnet") || model === "import:birdnet-analyzer" || model === "import:birdnet-pi";
const BIRDNET_LICENCE = "https://creativecommons.org/licenses/by-nc-sa/4.0/";

const LICENSES: [string, string][] = [["CC0-1.0", "CC0 (public domain)"], ["CC-BY-4.0", "CC BY 4.0 (credit required)"], ["CC-BY-NC-4.0", "CC BY-NC 4.0 (non-commercial)"]];

/** Describe the dataset once; export it for GBIF and other tools, or publish it straight to Wildlife Network. */
export default function Publish({ summary, refresh, onError }: { summary: Summary; refresh: () => void; onError: (e: string) => void }) {
  const t = useT();
  const [info, setInfo] = useState<DatasetInfo>(summary.dataset);
  const [saved, setSaved] = useState(true);
  // What is typed in "People to credit" stays as typed (spaces, new lines); the list of names is worked out from it.
  const [peopleText, setPeopleText] = useState(summary.dataset.people.join("\n"));
  const [msg, setMsg] = useState<string | null>(null);
  const [dataset, setDataset] = useState("");
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<[number, number] | null>(null);
  const [report, setReport] = useState<PublishReport | null>(null);
  // Occupancy date range (local days, both included), prefilled with the first and last recording days.
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  // Whether accepted detections from BirdNET are in this project, for the note on its licence next to the dataset licence.
  const [birdnet, setBirdnet] = useState(false);

  useEffect(() => { const un = listen<[number, number]>("publish-progress", (e) => setSent(e.payload)); return () => { un.then((f) => f()); }; }, []);
  // The dataset this project went to last time; the upload key is never kept.
  useEffect(() => { api.recordingDays().then((d) => { if (d) { setFrom(d[0]); setTo(d[1]); } }).catch(() => {}); }, []);
  useEffect(() => { api.species().then((rows) => setBirdnet(rows.some((r) => r.kept > 0 && isBirdnet(r.model)))).catch(() => {}); }, []);
  useEffect(() => { api.publishedDataset().then((id) => { if (id) setDataset((d) => d || id); }).catch(() => {}); }, []);

  const set = (patch: Partial<DatasetInfo>) => { setInfo({ ...info, ...patch }); setSaved(false); };
  async function saveInfo() { try { await api.setSetting("dataset", JSON.stringify(info)); setSaved(true); refresh(); } catch (e) { onError(String(e)); } }

  async function exportAs(format: string) {
    if (!saved) await saveInfo();
    const base = info.title.replace(/[^\w-]+/g, "-").slice(0, 60) || "detections";
    let out: string | null = null;
    if (format === "raven") { const d = await open({ title: t("Folder for Raven selection tables"), directory: true }); out = typeof d === "string" ? d : null; }
    else if (format === "audacity") { const d = await open({ title: t("Folder for Audacity labels"), directory: true }); out = typeof d === "string" ? d : null; }
    else if (format === "camtrapdp") { const d = await open({ title: t("Empty folder for the Camtrap DP package"), directory: true }); out = typeof d === "string" ? d : null; }
    else {
      const occ = format.startsWith("occupancy");
      const ext = occ ? "csv" : { dwca: "zip", wdx: "ndjson", csv: "csv", kaleidoscope: "csv" }[format]!;
      const name = format === "kaleidoscope" ? "id.csv" : occ ? `${base}-occupancy-${format === "occupancy-day" ? "days" : "weeks"}.csv` : `${base}${format === "dwca" ? "-dwca" : ""}.${ext}`;
      out = await save({ title: t("Export"), defaultPath: name, filters: [{ name: format === "kaleidoscope" ? "Kaleidoscope id.csv" : occ ? "CSV" : format.toUpperCase(), extensions: [ext] }] });
    }
    if (!out) return;
    setBusy(true); setMsg(null);
    try { const n = format.startsWith("occupancy") ? await api.exportTo(format, out, from || null, to || null) : await api.exportTo(format, out); setMsg(format.startsWith("occupancy") ? t("Occupancy table saved to {path}, built from {n} detections, with minutes recorded per site in {effort}.", { n: n.toLocaleString(), path: shortPath(out), effort: shortPath(out.replace(/\.csv$/i, "") + "-effort.csv") }) : format === "raven" ? t("{n} detections exported to {path}, one selection table per site. Begin Path names each recording and File Offset (s) is the time inside it; Begin Time (s) runs on from the start of the first recording in the table, as if its recordings were played one after another.", { n: n.toLocaleString(), path: shortPath(out) }) : format === "camtrapdp" ? t("{n} observations exported to {path}. Images with people were left out, and so were images without a time or a camera without a place.", { n: n.toLocaleString(), path: shortPath(out) }) : t("{n} detections exported to {path}.", { n: n.toLocaleString(), path: shortPath(out) })); } catch (e) { onError(String(e)); }
    setBusy(false);
  }

  async function publish(submit: boolean) {
    if (!saved) await saveInfo();
    setBusy(true); setReport(null); setSent(null);
    try { setReport(await api.publishTo(dataset, key, submit)); } catch (e) { onError(String(e)); }
    setBusy(false);
  }

  return (
    <section>
      <header className="head"><div><h2>{t("Export and publish")}</h2>
        <p className="muted">{t("Only accepted detections leave Studio: in range for their place and week, at or above each species' reviewed threshold, and not marked wrong. Detections you marked yes are always included.")}</p></div></header>

      <div className="card form">
        <h3>{t("About this dataset")}</h3>
        <label className="field">{t("Title")}<input value={info.title} onChange={(e) => set({ title: e.target.value })} /></label>
        <label className="field">{t("Institution")}<input value={info.institution ?? ""} onChange={(e) => set({ institution: e.target.value || null })} /></label>
        <label className="field">{t("People to credit, one per line")}<textarea rows={3} value={peopleText} onChange={(e) => { setPeopleText(e.target.value); set({ people: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean) }); }} /></label>
        <label className="field">{t("How it was collected")}<textarea rows={3} value={info.description ?? ""} onChange={(e) => set({ description: e.target.value || null })} /></label>
        <label className="field">{t("Licence")}
          <select value={info.license} onChange={(e) => set({ license: e.target.value })}>{LICENSES.map(([k, l]) => <option key={k} value={k}>{t(l)}</option>)}</select>
        </label>
        {birdnet && <p className="muted small">{t("This project has BirdNET results. The BirdNET model is under")}{" "}
          <button className="link inline" onClick={() => openUrl(BIRDNET_LICENCE)}>CC BY-NC-SA 4.0</button>{" "}
          {t("(non-commercial, share alike). Whether that also covers the detections it makes is not settled. To stay on the safe side, choose CC BY-NC 4.0. Every export credits BirdNET and its paper.")}</p>}
        {!saved && <button onClick={saveInfo}>{t("Save details")}</button>}
      </div>

      <div className="card">
        <h3>{t("Export files")}</h3>
        <div className="exports">
          <button disabled={busy} onClick={() => exportAs("dwca")}><b>Darwin Core Archive</b><small>{t("For GBIF: upload to your IPT or send to your GBIF node")}</small></button>
          <button disabled={busy} onClick={() => exportAs("wdx")}><b>WDX</b><small>{t("Open detection format, one event per line")}</small></button>
          <button disabled={busy} onClick={() => exportAs("raven")}><b>Raven</b><small>{t("One selection table per site, opening all its recordings in Raven Pro")}</small></button>
          <button disabled={busy} onClick={() => exportAs("audacity")}><b>Audacity</b><small>{t("One label file per recording")}</small></button>
          <button disabled={busy} onClick={() => exportAs("csv")}><b>CSV</b><small>{t("One row per detection or camera-trap box, for R, Python or a spreadsheet")}</small></button>
          <button disabled={busy} onClick={() => exportAs("occupancy-day")}><b>{t("Occupancy by day")}</b><small>{t("Species by site by day: 1 detected, 0 recorded but not detected, NA not recorded. For occupancy models in R (unmarked, spOccupancy), with a minutes-recorded table")}</small></button>
          <button disabled={busy} onClick={() => exportAs("occupancy-week")}><b>{t("Occupancy by week")}</b><small>{t("The same table with Monday-to-Sunday weeks, for long deployments")}</small></button>
          <div className="occupancy-dates">
            <label className="field">{t("Occupancy: first day")}<input type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} /></label>
            <label className="field">{t("Last day")}<input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} /></label>
            <small className="muted">{t("Leave out incomplete first and last days of a deployment.")}</small>
          </div>
          <button disabled={busy} onClick={() => exportAs("kaleidoscope")}><b>Kaleidoscope id.csv</b><small>{t("For Kaleidoscope users: your yes answers go in MANUAL ID")}</small></button>
          {summary.images && <button disabled={busy} onClick={() => exportAs("camtrapdp")}><b>Camtrap DP</b><small>{t("Camera-trap images: deployments, media and observations, for GBIF, Agouti or camtraptor")}</small></button>}
        </div>
        {msg && <p className="note">{msg}</p>}
      </div>

      <div className="card form">
        <h3>{t("Publish to Wildlife Network")}</h3>
        <p className="muted">{t("Create a dataset at")} <button className="link inline" onClick={() => openUrl("https://wlnw.org/datasets/new")}>wlnw.org/datasets</button> {t("(sign in with ORCID), then create its upload key on the dataset page and paste both here. The site checks every record again and credits the dataset by name wherever it is used. Sending again is safe: duplicates are ignored.")}</p>
        <label className="field">{t("Dataset id")}<input value={dataset} onChange={(e) => setDataset(e.target.value)} placeholder="park-acoustic-2024-a1b2c3" /></label>
        <label className="field">{t("Upload key")}<input type="password" value={key} onChange={(e) => setKey(e.target.value)} placeholder="wnds_..." autoComplete="off" /></label>
        <div className="row">
          <button disabled={busy || !dataset || !key} onClick={() => publish(false)}>{t("Send records")}</button>
          <button className="primary" disabled={busy || !dataset || !key} onClick={() => publish(true)}>{t("Send and submit")}</button>
        </div>
        {busy && sent && <p className="muted">{t("Sent {done} of {total}...", { done: sent[0].toLocaleString(), total: sent[1].toLocaleString() })}</p>}
        {report && <p className="note">{report.left_out
          ? t("Sent {sent}: {added} added, {dupes} already there, {left} left out by the site (name not recognised or below the dataset's cut-off).", { sent: report.sent.toLocaleString(), added: report.added.toLocaleString(), dupes: report.duplicates.toLocaleString(), left: report.left_out.toLocaleString() })
          : t("Sent {sent}: {added} added, {dupes} already there.", { sent: report.sent.toLocaleString(), added: report.added.toLocaleString(), dupes: report.duplicates.toLocaleString() })}
          {report.status === "live" && " " + t("The dataset is live.")}{report.status === "review" && " " + t("Submitted: a reviewer will look at it.")}
          {report.from_base > 0 && <><br />{t("{n} detections came live from a Wildlife Network Base, which already shares them with Wildlife Network, so they were not sent again.", { n: report.from_base.toLocaleString() })}</>}
          {report.protected > 0 && <><br />{t("{n} records are of protected species, so Studio sent them with the place rounded to about 110 km and without the recorder or file name.", { n: report.protected.toLocaleString() })}</>}
          {report.no_place_or_time > 0 && <><br />{t("{n} accepted detections were not sent because their recorder or camera has no place, or the file has no time. Set them on the Recordings screen and send again.", { n: report.no_place_or_time.toLocaleString() })}</>}
          {report.details_error && <><br />{t("The records went, but the title and credits could not be updated: {e}", { e: report.details_error })}</>}
          <br /><button className="link inline" onClick={() => openUrl(`https://wlnw.org/datasets/${encodeURIComponent(dataset)}`)}>{t("Open the dataset on wlnw.org")}</button>{" "}
          <span className="muted">{t("Records count in the weekly totals on species and place pages once the dataset is live, not on the live map.")}</span></p>}
      </div>
    </section>
  );
}
