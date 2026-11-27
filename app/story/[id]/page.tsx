import { notFound } from "next/navigation";
import { sql } from "@/lib/db";
import Study from "@/components/Study";

export const dynamic = "force-dynamic";

export default async function StoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const rows = await sql`SELECT id, title, data FROM stories WHERE id = ${Number(id)}`;
  if (!rows[0]) notFound();
  return <Study id={rows[0].id} title={rows[0].title} data={rows[0].data} />;
}
