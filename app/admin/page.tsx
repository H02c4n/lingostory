"use client";
import { useState } from "react";
import Link from "next/link";

export default function Admin() {
  const [pw, setPw] = useState("");
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [level, setLevel] = useState("A2");
  const [json, setJson] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [savedId, setSavedId] = useState<number | null>(null);

  const headers = { "content-type": "application/json", "x-admin-password": pw };

  async function process() {
    setBusy(true); setMsg(""); setSavedId(null);
    try {
      const r = await fetch("/api/import", { method: "POST", headers, body: JSON.stringify({ text }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Hata");
      setTitle(j.title);
      setJson(JSON.stringify(j.data, null, 2));
    } catch (e: any) { setMsg(e.message); }
    setBusy(false);
  }

  async function save() {
    setBusy(true); setMsg("");
    try {
      const r = await fetch("/api/stories", { method: "POST", headers, body: JSON.stringify({ title, level, data: JSON.parse(json) }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Hata");
      setSavedId(j.id);
    } catch (e: any) { setMsg(e.message); }
    setBusy(false);
  }

  let info = "";
  try { const d = JSON.parse(json); info = `${d.words.length} kelime · ${d.story.en.length} paragraf`; } catch { if (json) info = "JSON geçersiz"; }

  return (
    <main>
      <Link href="/" className="mut small">← Hikayeler</Link>
      <h1>Doküman ekle</h1>
      <p className="mut">Kelime listesini ve hikayeyi birlikte yapıştır. İsveççe karşılıklar ve Türkçe anlamlar otomatik üretilir.</p>
      <input type="password" placeholder="Yönetim şifresi" value={pw} onChange={(e) => setPw(e.target.value)} />
      <textarea style={{ font: "inherit", minHeight: 220 }} placeholder="Dokümanı buraya yapıştır" value={text} onChange={(e) => setText(e.target.value)} />
      <button className="p" disabled={busy || !text || !pw} onClick={process}>{busy && !json ? "İşleniyor…" : "İşle"}</button>
      {msg && <p style={{ color: "var(--no)" }}>{msg}</p>}

      {json && (
        <>
          <h1 style={{ fontSize: 20, marginTop: 28 }}>Önizleme</h1>
          <p className="mut small">{info}. Gerekirse JSON’u düzenle, sonra kaydet.</p>
          <input placeholder="Başlık" value={title} onChange={(e) => setTitle(e.target.value)} />
          <select value={level} onChange={(e) => setLevel(e.target.value)}>
            {["A1", "A2", "B1", "B2", "C1"].map((l) => <option key={l}>{l}</option>)}
          </select>
          <textarea style={{ minHeight: 360 }} value={json} onChange={(e) => setJson(e.target.value)} />
          <button className="p" disabled={busy || info === "JSON geçersiz"} onClick={save}>Kaydet</button>
          {savedId && <p>Kaydedildi. <Link href={`/story/${savedId}`}><b>Hikayeyi aç</b></Link></p>}
        </>
      )}
    </main>
  );
}
