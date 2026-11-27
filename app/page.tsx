import Link from "next/link";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Home() {
  const rows = await sql`SELECT id, title, level, jsonb_array_length(data->'words') AS n FROM stories ORDER BY id DESC`;
  return (
    <main>
      <h1>Hikayeler</h1>
      <p className="mut">Bir hikaye seç, İngilizce ya da İsveççe çalış.</p>
      <div style={{ height: 14 }} />
      {rows.length === 0 && (
        <div className="card">
          <p>Henüz hikaye yok. İlk dokümanını yapıştırarak başla.</p>
          <Link className="btn p" href="/admin">Doküman ekle</Link>
        </div>
      )}
      {rows.map((r: any) => (
        <Link key={r.id} href={`/story/${r.id}`} className="card lib">
          <b>{r.title}</b>
          <span className="mut small">{r.level} · {r.n} kelime</span>
        </Link>
      ))}
      {rows.length > 0 && <p className="center small"><Link href="/admin" className="mut">Doküman ekle</Link></p>}
    </main>
  );
}
