import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

const ADMIN_CODE = "neighbors2026";

function getSupabase(adminCode?: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    global: { headers: adminCode ? { "x-admin-code": adminCode } : {} },
  });
}

const NO_CACHE = { "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0" };

export async function GET() {
  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json({ notice: "", works: [], portfolio: [], initialized: false }, { headers: NO_CACHE });
  }
  const { data, error } = await supabase
    .from("notice_state")
    .select("notice, works, portfolio")
    .eq("id", 1)
    .maybeSingle();
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400, headers: NO_CACHE });
  }
  return NextResponse.json(
    {
      notice: typeof data?.notice === "string" ? data.notice : "",
      works: Array.isArray(data?.works) ? data.works : [],
      portfolio: Array.isArray(data?.portfolio) ? data.portfolio : [],
      initialized: Boolean(data),
    },
    { headers: NO_CACHE },
  );
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "请求格式错误" }, { status: 400, headers: NO_CACHE });
  }

  const adminCode = typeof body.adminCode === "string" ? body.adminCode : "";
  if (adminCode !== ADMIN_CODE) {
    return NextResponse.json({ error: "管理员口令不正确" }, { status: 403, headers: NO_CACHE });
  }

  const supabase = getSupabase(adminCode);
  if (!supabase) {
    return NextResponse.json({ error: "数据库未配置" }, { status: 503, headers: NO_CACHE });
  }

  const { data: existing } = await supabase
    .from("notice_state")
    .select("notice, works, portfolio")
    .eq("id", 1)
    .maybeSingle();

  const notice =
    body.notice !== undefined
      ? typeof body.notice === "string"
        ? body.notice.slice(0, 2000)
        : ""
      : (existing?.notice ?? "");
  const works =
    body.works !== undefined
      ? Array.isArray(body.works)
        ? body.works.slice(0, 12)
        : []
      : (existing?.works ?? []);
  const portfolio =
    body.portfolio !== undefined
      ? Array.isArray(body.portfolio)
        ? body.portfolio.slice(0, 30)
        : []
      : (existing?.portfolio ?? []);

  const { error } = await supabase.from("notice_state").upsert({
    id: 1,
    notice,
    works,
    portfolio,
    updated_at: new Date().toISOString(),
  });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400, headers: NO_CACHE });
  }
  return NextResponse.json({ ok: true }, { headers: NO_CACHE });
}
