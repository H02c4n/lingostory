"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { StoryData, Word } from "@/lib/types";

type Lang = "en" | "sv";
type Tab = "words" | "cards" | "story" | "quiz";
type Ctx = {
  W: Word[]; L: Lang; known: Set<number>;
  toggle: (i: number) => void; mark: (i: number) => void; reset: () => void;
  tw: (w: Word) => string; ex: (w: Word) => string; say: (t: string) => void;
};
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
const TOKEN = /\[\[(.+?)\|(.+?)\]\]/g;

export default function Study({ id, title, data }: { id: number; title: string; data: StoryData }) {
  const W = data.words;
  const [L, setL] = useState<Lang>("en");
  const [tab, setTab] = useState<Tab>("words");
  const [kn, setKn] = useState<Record<Lang, number[]>>({ en: [], sv: [] });
  const [ready, setReady] = useState(false);
  const key = `kn:${id}`;

  useEffect(() => {
    try {
      const j = JSON.parse(localStorage.getItem(key) || "{}");
      setKn({ en: j.en || [], sv: j.sv || [] });
    } catch {}
    setReady(true);
  }, [key]);

  const persist = (n: Record<Lang, number[]>) => {
    setKn(n);
    try { localStorage.setItem(key, JSON.stringify(n)); } catch {}
  };
  const known = new Set(kn[L]);
  const c: Ctx = {
    W, L, known,
    toggle: (i) => persist({ ...kn, [L]: known.has(i) ? kn[L].filter((x) => x !== i) : [...kn[L], i] }),
    mark: (i) => { if (!known.has(i)) persist({ ...kn, [L]: [...kn[L], i] }); },
    reset: () => persist({ ...kn, [L]: [] }),
    tw: (w) => (L === "en" ? w.en : w.sv),
    ex: (w) => (L === "en" ? w.enEx : w.svEx),
    say: (t) => {
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(t);
        u.lang = L === "en" ? "en-US" : "sv-SE";
        speechSynthesis.speak(u);
      } catch {}
    },
  };
  const tabs: [Tab, string][] = [["words", "Kelimeler"], ["cards", "Kartlar"], ["story", "Hikaye"], ["quiz", "Test"]];

  return (
    <main>
      <Link href="/" className="mut small">← Hikayeler</Link>
      <h1>{title}</h1>
      <div className="seg" style={{ marginTop: 12 }}>
        <button className={L === "en" ? "on" : ""} onClick={() => setL("en")}>English</button>
        <button className={L === "sv" ? "on" : ""} onClick={() => setL("sv")}>Svenska</button>
      </div>
      <div className="bar"><i style={{ width: `${(known.size / W.length) * 100}%` }} /></div>
      {ready && (
        <>
          {tab === "words" && <Words c={c} />}
          {tab === "cards" && <Cards key={L} c={c} />}
          {tab === "story" && <Story c={c} data={data} />}
          {tab === "quiz" && <Quiz key={L} c={c} />}
        </>
      )}
      <nav className="tabs"><div>
        {tabs.map(([t, label]) => (
          <button key={t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{label}</button>
        ))}
      </div></nav>
    </main>
  );
}

function Detail({ c, w }: { c: Ctx; w: Word }) {
  return c.L === "en"
    ? <>{w.enDef}<br /><i>{w.enEx}</i></>
    : <><i>{w.svEx}</i><br />{w.svExTr}</>;
}

function Words({ c }: { c: Ctx }) {
  const [q, setQ] = useState("");
  const [un, setUn] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const ids = c.W.map((_, i) => i).filter(
    (i) => (!un || !c.known.has(i)) && (c.tw(c.W[i]) + " " + c.W[i].tr).toLowerCase().includes(q.toLowerCase())
  );
  return (
    <>
      <input placeholder="Kelime ara" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="seg">
        <button className={!un ? "on" : ""} onClick={() => setUn(false)}>Hepsi ({c.W.length})</button>
        <button className={un ? "on" : ""} onClick={() => setUn(true)}>Öğrenilecek ({c.W.length - c.known.size})</button>
      </div>
      {ids.map((i) => {
        const w = c.W[i];
        return (
          <div key={i} className="card" onClick={() => setOpen(open === i ? null : i)}>
            <div className="row">
              <div>
                <span className="word">{c.tw(w)}</span>
                {c.L === "en" && w.ipa && <span className="ipa">[{w.ipa}]</span>}
              </div>
              <div onClick={(e) => e.stopPropagation()}>
                <button className="ic" aria-label="Dinle" onClick={() => c.say(c.tw(w))}>🔊</button>{" "}
                <button className="ic" aria-label="Öğrendim" onClick={() => c.toggle(i)}>{c.known.has(i) ? "✅" : "⬜"}</button>
              </div>
            </div>
            <span className="tr">{w.tr}</span>
            {open === i && <div className="more"><Detail c={c} w={w} /></div>}
          </div>
        );
      })}
      {ids.length === 0 && <p className="center mut">Sonuç yok</p>}
    </>
  );
}

function Cards({ c }: { c: Ctx }) {
  const all = c.W.map((_, i) => i);
  const [deck, setDeck] = useState(() => shuffle(all.filter((i) => !c.known.has(i))));
  const [n, setN] = useState(0);
  const [flip, setFlip] = useState(false);
  if (n >= deck.length) {
    return (
      <div className="card center" style={{ padding: 32 }}>
        <h2>{deck.length ? "Tur bitti" : "Hepsini biliyorsun"}</h2>
        <p className="mut">{c.known.size}/{c.W.length} kelime öğrenildi</p>
        <button className="p" onClick={() => { c.reset(); setDeck(shuffle(all)); setN(0); }}>Baştan başla</button>
      </div>
    );
  }
  const i = deck[n], w = c.W[i];
  const next = (ok: boolean) => {
    if (ok) c.mark(i); else setDeck([...deck, i]);
    setN(n + 1); setFlip(false);
  };
  return (
    <>
      <p className="mut center small">{n + 1} / {deck.length}</p>
      <div className="card flash" onClick={() => setFlip(!flip)}>
        {flip ? (
          <>
            <div className="back">{w.tr}</div>
            <div className="mut"><Detail c={c} w={w} /></div>
          </>
        ) : (
          <>
            <div className="big">{c.tw(w)}</div>
            {c.L === "en" && w.ipa && <div className="ipa" style={{ margin: 0 }}>[{w.ipa}]</div>}
            <button className="ic" aria-label="Dinle" onClick={(e) => { e.stopPropagation(); c.say(c.tw(w)); }}>🔊</button>
            <div className="mut small">Türkçesi için dokun</div>
          </>
        )}
      </div>
      <div className="acts">
        <button onClick={() => next(false)}>Tekrar</button>
        <button className="p" onClick={() => next(true)}>Biliyorum</button>
      </div>
    </>
  );
}

function Story({ c, data }: { c: Ctx; data: StoryData }) {
  const [sel, setSel] = useState<number | null>(null);
  const paras = data.story[c.L];
  const w = sel !== null ? c.W[sel] : null;
  return (
    <>
      <p className="mut small">Altı çizili kelimelere dokun: Türkçe anlamı açılır.</p>
      <button onClick={() => c.say(paras.join(" ").replace(TOKEN, "$1"))}>🔊 Hikayeyi dinle</button>
      <div className="card story" style={{ marginTop: 12 }}>
        {paras.map((p, k) => (
          <p key={k}>
            {p.split(/(\[\[.+?\|.+?\]\])/g).map((part, j) => {
              const m = part.match(/^\[\[(.+?)\|(.+?)\]\]$/);
              if (!m) return part;
              const idx = c.W.findIndex((x) => x.en === m[2]);
              return idx < 0 ? m[1] : <span key={j} className="hw" onClick={() => setSel(idx)}>{m[1]}</span>;
            })}
          </p>
        ))}
      </div>
      {w && sel !== null && (
        <div className="sheet"><div>
          <div className="row">
            <span className="word">{c.tw(w)}</span>
            <button className="ic" aria-label="Kapat" onClick={() => setSel(null)}>✕</button>
          </div>
          <span className="tr">{w.tr}</span>
          <div className="more"><Detail c={c} w={w} /></div>
          <div className="acts">
            <button onClick={() => c.say(c.tw(w))}>🔊 Dinle</button>
            <button className="p" onClick={() => { c.mark(sel); setSel(null); }}>Biliyorum</button>
          </div>
        </div></div>
      )}
    </>
  );
}

function Quiz({ c }: { c: Ctx }) {
  const [run, setRun] = useState(0);
  return <QuizRun key={run} c={c} again={() => setRun(run + 1)} />;
}

function QuizRun({ c, again }: { c: Ctx; again: () => void }) {
  const [order] = useState(() => shuffle(c.W.map((_, i) => i)).slice(0, Math.min(10, c.W.length)));
  const [n, setN] = useState(0);
  const [score, setScore] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const opts = useMemo(() => {
    if (n >= order.length) return [];
    const i = order[n];
    return shuffle([i, ...shuffle(c.W.map((_, j) => j).filter((j) => j !== i)).slice(0, 3)]);
  }, [n]);
  if (n >= order.length) {
    return (
      <div className="card center" style={{ padding: 32 }}>
        <h2>{score} / {order.length}</h2>
        <button className="p" onClick={again}>Tekrar dene</button>
      </div>
    );
  }
  const i = order[n];
  const choose = (j: number) => {
    if (pick !== null) return;
    setPick(j);
    if (j === i) setScore(score + 1);
    setTimeout(() => { setN(n + 1); setPick(null); }, 900);
  };
  return (
    <>
      <p className="mut center small">Soru {n + 1} / {order.length}</p>
      <div className="card center" style={{ padding: 28 }}>
        <div className="word" style={{ fontSize: 32 }}>{c.tw(c.W[i])}</div>
        <button className="ic" aria-label="Dinle" style={{ marginTop: 8 }} onClick={() => c.say(c.tw(c.W[i]))}>🔊</button>
      </div>
      {opts.map((j) => (
        <button key={j} className={`opt ${pick !== null ? (j === i ? "ok" : j === pick ? "no" : "") : ""}`} onClick={() => choose(j)}>
          {c.W[j].tr}
        </button>
      ))}
    </>
  );
}
