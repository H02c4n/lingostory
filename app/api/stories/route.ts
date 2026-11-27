import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function POST(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Şifre yanlış" }, { status: 401 });
  const { title, level, data } = await req.json();
  if (!title || !Array.isArray(data?.words) || !Array.isArray(data?.story?.en) || !Array.isArray(data?.story?.sv))
    return NextResponse.json({ error: "Veri eksik" }, { status: 400 });
  const r = await sql`INSERT INTO stories (title, level, data) VALUES (${title}, ${level || "A2"}, ${JSON.stringify(data)}::jsonb) RETURNING id`;
  return NextResponse.json({ id: r[0].id });
}
