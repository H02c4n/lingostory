import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";

export const maxDuration = 60;

const SYSTEM = `You prepare language-learning material for Turkish speakers who learn English and Swedish.
The input is an English vocabulary list (word, IPA, definition, example) followed by an English story.
Reply with ONLY one JSON object, no markdown fences, in this shape:
{"title": string,
 "words": [{"en","ipa","sv","tr","enDef","enEx","svEx","svExTr"}],
 "story": {"en": [paragraph, ...], "sv": [paragraph, ...]}}
Rules:
- words: same order as the input. "en" is the base form as listed. "ipa" without brackets. "sv" is the Swedish base form (infinitive without "att"). "tr" is the natural Turkish meaning (at most two options separated by " / "). enDef and enEx come from the input (shorten the definition if long). svEx is one simple A1-A2 Swedish sentence using the word; svExTr is its Turkish translation.
- story.en: the input story split into paragraphs, wording unchanged. Mark every occurrence of a vocabulary word (any inflected form) as [[surface|en]] where "en" is exactly the words[].en value. Skip occurrences that have a different meaning.
- story.sv: a natural, simple Swedish translation, same paragraph count. Mark the Swedish equivalents with the same [[surface|en]] syntax and the same keys.
- Use [[ ]] only for this marking. Keep curly quotes as in the input.`;

function clean(data: any) {
  const keys = new Set<string>((data.words || []).map((w: any) => w.en));
  for (const l of ["en", "sv"]) {
    data.story[l] = data.story[l].map((p: string) =>
      p.replace(/\[\[(.+?)\|(.+?)\]\]/g, (_m, s, k) => (keys.has(k) ? `[[${s}|${k}]]` : s))
    );
  }
  return data;
}

export async function POST(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Şifre yanlış" }, { status: 401 });
  const { text } = await req.json();
  if (!text || text.length > 20000) return NextResponse.json({ error: "Metin boş ya da çok uzun" }, { status: 400 });

  const client = new Anthropic({
  baseURL: "https://api.anthropic.com",
  apiKey: process.env.LINGOSTORY_ANTHROPIC_KEY || process.env.ANTHROPIC_API_KEY,
});
  const msg = await client.messages.create({
    model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5",
    max_tokens: 8000,
    system: SYSTEM,
    messages: [{ role: "user", content: text }],
  });
  const raw = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("");
  try {
    const data = clean(JSON.parse(raw.replace(/```json|```/g, "").trim()));
    return NextResponse.json({ title: data.title, data: { words: data.words, story: data.story } });
  } catch {
    return NextResponse.json({ error: "Model geçerli bir sonuç döndürmedi, tekrar dene" }, { status: 502 });
  }
}
