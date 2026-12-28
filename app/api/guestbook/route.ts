import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

const NOT_CONFIGURED =
  "留言数据库还未配置：请在托管平台的 Environment Variables 里填入 NEXT_PUBLIC_SUPABASE_URL 和 NEXT_PUBLIC_SUPABASE_ANON_KEY，然后重新部署。";

function getSupabase(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;

  const headers: Record<string, string> = {};
  const visitorId = req.headers.get("x-visitor-id");
  const adminCode = req.headers.get("x-admin-code");
  if (visitorId) headers["x-visitor-id"] = visitorId;
  if (adminCode) headers["x-admin-code"] = adminCode;

  return createClient(url, key, { global: { headers } });
}

const SELECT_FIELDS =
  "id, name, content, visitor_id, avatar, created_at, message_likes(visitor_id), message_replies(id, message_id, name, content, visitor_id, created_at)";
const SELECT_FIELDS_FALLBACK =
  "id, name, content, visitor_id, created_at, message_likes(visitor_id), message_replies(id, message_id, name, content, visitor_id, created_at)";

const AVATAR_VALUES = [
  "/drawings/char-square.png",
  "/drawings/char-round.png",
  "/drawings/char-star.png",
  "/drawings/char-heart.png",
];

export async function GET(req: NextRequest) {
  const supabase = getSupabase(req);
  if (!supabase) {
    return NextResponse.json({ error: NOT_CONFIGURED }, { status: 503 });
  }
  const first = await supabase
    .from("messages")
    .select(SELECT_FIELDS)
    .order("created_at", { ascending: false })
    .limit(100);
  if (!first.error) {
    return NextResponse.json({ messages: first.data ?? [] });
  }
  // 兼容尚未添加 avatar 列的旧表
  const fallback = await supabase
    .from("messages")
    .select(SELECT_FIELDS_FALLBACK)
    .order("created_at", { ascending: false })
    .limit(100);
  if (fallback.error) {
    return NextResponse.json({ error: fallback.error.message }, { status: 400 });
  }
  return NextResponse.json({ messages: fallback.data ?? [] });
}

export async function POST(req: NextRequest) {
  const supabase = getSupabase(req);
  if (!supabase) {
    return NextResponse.json({ error: NOT_CONFIGURED }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "请求格式错误" }, { status: 400 });
  }

  const action = typeof body.action === "string" ? body.action : "";
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  let error: { message: string } | null = null;

  switch (action) {
    case "create": {
      const name = str(body.name);
      const content = str(body.content);
      if (!name || !content || name.length > 30 || content.length > 300) {
        return NextResponse.json({ error: "昵称 1–30 字、留言 1–300 字" }, { status: 400 });
      }
      const avatar = AVATAR_VALUES.includes(str(body.avatar)) ? str(body.avatar) : "";
      const row = {
        name,
        content,
        visitor_id: str(body.visitor_id),
        avatar,
      };
      let insertError = (await supabase.from("messages").insert(row)).error;
      if (insertError && /avatar/.test(insertError.message)) {
        // 兼容尚未添加 avatar 列的旧表
        insertError = (
          await supabase.from("messages").insert({
            name,
            content,
            visitor_id: str(body.visitor_id),
          })
        ).error;
      }
      error = insertError;
      break;
    }
    case "like": {
      const messageId = str(body.message_id);
      const visitorId = str(body.visitor_id);
      if (!messageId || !visitorId) {
        return NextResponse.json({ error: "缺少点赞信息" }, { status: 400 });
      }
      error = (
        await supabase.from("message_likes").insert({
          message_id: messageId,
          visitor_id: visitorId,
        })
      ).error;
      break;
    }
    case "unlike": {
      const messageId = str(body.message_id);
      const visitorId = str(body.visitor_id);
      if (!messageId || !visitorId) {
        return NextResponse.json({ error: "缺少点赞信息" }, { status: 400 });
      }
      error = (
        await supabase
          .from("message_likes")
          .delete()
          .eq("message_id", messageId)
          .eq("visitor_id", visitorId)
      ).error;
      break;
    }
    case "reply": {
      const messageId = str(body.message_id);
      const name = str(body.name) || "路过的朋友";
      const content = str(body.content);
      if (!messageId || !content || name.length > 30 || content.length > 200) {
        return NextResponse.json({ error: "回复 1–200 字" }, { status: 400 });
      }
      error = (
        await supabase.from("message_replies").insert({
          message_id: messageId,
          name,
          content,
          visitor_id: str(body.visitor_id),
        })
      ).error;
      break;
    }
    case "delete_message": {
      const id = str(body.id);
      if (!id) return NextResponse.json({ error: "缺少留言编号" }, { status: 400 });
      error = (await supabase.from("messages").delete().eq("id", id)).error;
      break;
    }
    case "delete_reply": {
      const id = str(body.id);
      if (!id) return NextResponse.json({ error: "缺少回复编号" }, { status: 400 });
      error = (await supabase.from("message_replies").delete().eq("id", id)).error;
      break;
    }
    default:
      return NextResponse.json({ error: "未知操作" }, { status: 400 });
  }

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
