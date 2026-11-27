import { neon } from "@neondatabase/serverless";
export const sql = (s: TemplateStringsArray, ...v: any[]) => neon(process.env.DATABASE_URL!)(s, ...v);
