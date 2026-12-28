"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import "./guestbook-moments.css";

type Like = { visitor_id: string };
type Reply = {
  id: string;
  message_id: string;
  name: string;
  content: string;
  visitor_id: string;
  created_at: string;
};
type Message = {
  id: string;
  name: string;
  content: string;
  visitor_id: string;
  avatar?: string;
  created_at: string;
  message_likes: Like[];
  message_replies: Reply[];
};

const AVATARS = [
  "/drawings/char-square.png",
  "/drawings/char-round.png",
  "/drawings/char-star.png",
  "/drawings/char-heart.png",
];

function avatarFor(key: string) {
  let sum = 0;
  for (let i = 0; i < key.length; i++) sum += key.charCodeAt(i);
  return AVATARS[sum % AVATARS.length];
}

function formatDate(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
}

function makeVisitorId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `v-${Math.random().toString(36).slice(2)}-${Date.now()}`;
}

async function apiRequest(
  action: string | null,
  payload: Record<string, unknown>,
  headers: Record<string, string>,
): Promise<Record<string, unknown>> {
  const res = await fetch("/api/guestbook", {
    method: action ? "POST" : "GET",
    headers: {
      ...(action ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: action ? JSON.stringify({ action, ...payload }) : undefined,
    cache: "no-store",
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    throw new Error(typeof data.error === "string" ? data.error : `请求失败 (${res.status})`);
  }
  return data;
}

function errText(e: unknown) {
  return e instanceof Error ? e.message : String(e);
}

export default function GuestbookBoard() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [avatar, setAvatar] = useState<string>(AVATARS[0]);
  const [items, setItems] = useState<Message[]>([]);
  const [visitorId, setVisitorId] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [showAdmin, setShowAdmin] = useState(false);
  const [adminInput, setAdminInput] = useState("");
  const [adminCode, setAdminCode] = useState("");
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);

  useEffect(() => {
    let id = localStorage.getItem("neighbors-visitor-id");
    if (!id) {
      id = makeVisitorId();
      localStorage.setItem("neighbors-visitor-id", id);
    }
    setVisitorId(id);
    const savedName = localStorage.getItem("neighbors-guest-name");
    if (savedName) setName(savedName);
    const savedAvatar = localStorage.getItem("neighbors-guest-avatar");
    if (savedAvatar && AVATARS.includes(savedAvatar)) setAvatar(savedAvatar);
    else setAvatar(avatarFor(id));
    const savedAdmin = localStorage.getItem("neighbors-admin-code");
    if (savedAdmin) {
      setAdminCode(savedAdmin);
      setAdminInput(savedAdmin);
    }
  }, []);

  const headers = useMemo(
    () => ({
      "x-visitor-id": visitorId,
      ...(adminCode ? { "x-admin-code": adminCode } : {}),
    }),
    [visitorId, adminCode],
  );

  const load = useCallback(async (): Promise<Message[]> => {
    try {
      const data = await apiRequest(null, {}, headers);
      const list = ((data.messages ?? []) as Message[]).map((m) => ({
        ...m,
        message_likes: m.message_likes ?? [],
        message_replies: [...(m.message_replies ?? [])].sort(
          (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
        ),
      }));
      setItems(list);
      return list;
    } catch (e) {
      setFeedback(`读取失败：${errText(e)}`);
      return [];
    } finally {
      setLoading(false);
    }
  }, [headers]);

  useEffect(() => {
    if (visitorId) load();
  }, [visitorId, load]);

  const isAdmin = adminCode.trim().length > 0;
  const canDelete = (owner: string) =>
    isAdmin || (visitorId !== "" && owner !== "" && owner === visitorId);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanMessage = message.trim();
    if (!cleanName || !cleanMessage) {
      setFeedback("昵称和想说的话都要填哦。");
      return;
    }
    setSending(true);
    setFeedback(null);
    try {
      await apiRequest(
        "create",
        { name: cleanName, content: cleanMessage, visitor_id: visitorId, avatar },
        headers,
      );
      localStorage.setItem("neighbors-guest-name", cleanName);
      localStorage.setItem("neighbors-guest-avatar", avatar);
      setMessage("");
      setFeedback("留下啦 ✓");
      await load();
    } catch (err) {
      setFeedback(`发送失败：${errText(err)}`);
    } finally {
      setSending(false);
    }
  }

  async function toggleLike(msg: Message) {
    const liked = msg.message_likes.some((l) => l.visitor_id === visitorId);
    try {
      await apiRequest(
        liked ? "unlike" : "like",
        { message_id: msg.id, visitor_id: visitorId },
        headers,
      );
      await load();
    } catch (err) {
      setFeedback(`操作失败：${errText(err)}`);
    }
  }

  async function submitReply(msgId: string) {
    const text = replyText.trim();
    if (!text) return;
    const replyName = name.trim() || "路过的朋友";
    try {
      await apiRequest(
        "reply",
        { message_id: msgId, name: replyName, content: text, visitor_id: visitorId },
        headers,
      );
      setReplyTo(null);
      setReplyText("");
      await load();
    } catch (err) {
      setFeedback(`回复失败：${errText(err)}`);
    }
  }

  async function deleteRow(table: "messages" | "message_replies", id: string) {
    if (!window.confirm("确定要删除这条内容吗？")) return;
    try {
      await apiRequest(
        table === "messages" ? "delete_message" : "delete_reply",
        { id },
        headers,
      );
      const next = await load();
      if (next.some((m) => m.id === id || m.message_replies.some((r) => r.id === id))) {
        setFeedback("没有权限删除：只能删自己发的内容，或检查管理员口令。");
      } else {
        setFeedback("已删除");
      }
    } catch (err) {
      setFeedback(`删除失败：${errText(err)}`);
    }
  }

  function applyAdmin() {
    const code = adminInput.trim();
    setAdminCode(code);
    if (code) localStorage.setItem("neighbors-admin-code", code);
    else localStorage.removeItem("neighbors-admin-code");
    setShowAdmin(false);
    setFeedback(code ? "已开启管理模式" : "已退出管理模式");
  }

  function exitAdmin() {
    setAdminCode("");
    setAdminInput("");
    localStorage.removeItem("neighbors-admin-code");
    setFeedback("已退出管理模式");
  }

  return (
    <div className="moments">
      <form className="moments-compose" onSubmit={handleSubmit}>
        <div className="moments-compose-top">
          <div className="moments-avatar-wrap">
            <button
              type="button"
              className="moments-compose-avatar"
              onClick={() => setAvatarPickerOpen((v) => !v)}
              aria-label="点击更换头像"
              aria-expanded={avatarPickerOpen}
            >
              <img src={avatar} alt="" />
            </button>
            {avatarPickerOpen && (
              <div className="moments-avatar-pop" role="group" aria-label="选择头像">
                {AVATARS.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    className={`moments-avatar-choice ${avatar === src ? "is-selected" : ""}`}
                    onClick={() => {
                      setAvatar(src);
                      setAvatarPickerOpen(false);
                    }}
                    aria-label={`选择第 ${i + 1} 个小人头像`}
                    aria-pressed={avatar === src}
                  >
                    <img src={src} alt="" draggable={false} />
                  </button>
                ))}
              </div>
            )}
          </div>
          <input
            className="moments-compose-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="你的昵称"
            maxLength={30}
            required
          />
        </div>
        <textarea
          className="moments-compose-text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="留下一句温柔的话吧…"
          maxLength={300}
          required
        />
        <div className="moments-compose-foot">
          <span className="moments-feedback">{feedback}</span>
          <button type="submit" className="moments-send" disabled={sending}>
            {sending ? "Sending…" : "发送"}
          </button>
        </div>
      </form>

      <div className="moments-bar">
        <span className="moments-bar-title">大家说的话</span>
        <div className="moments-bar-right">
          <span className="moments-count">{loading ? "LOADING" : `${items.length} MESSAGES`}</span>
          <button type="button" className="moments-mini" onClick={() => setShowAdmin((v) => !v)}>
            {isAdmin ? "管理模式" : "管理"}
          </button>
        </div>
      </div>

      {showAdmin && (
        <div className="moments-admin">
          <input
            type="password"
            value={adminInput}
            onChange={(e) => setAdminInput(e.target.value)}
            placeholder="管理员口令"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyAdmin();
              }
            }}
          />
          <button type="button" className="moments-mini" onClick={applyAdmin}>
            确定
          </button>
          {isAdmin && (
            <button type="button" className="moments-mini" onClick={exitAdmin}>
              退出
            </button>
          )}
        </div>
      )}

      <div className="moments-feed">
        {loading ? (
          <div className="moments-empty">正在读取留言…</div>
        ) : items.length === 0 ? (
          <div className="moments-empty">还没有留言，来写下第一句吧。</div>
        ) : (
          items.map((item) => {
            const liked = item.message_likes.some((l) => l.visitor_id === visitorId);
            return (
              <article className="moment" key={item.id}>
                <span className="moment-avatar">
                  <img
                    src={
                      item.avatar && AVATARS.includes(item.avatar)
                        ? item.avatar
                        : avatarFor(item.visitor_id || item.name)
                    }
                    alt=""
                  />
                </span>
                <div className="moment-body">
                  <div className="moment-head">
                    <span className="moment-name">{item.name}</span>
                    <span className="moment-date">{formatDate(item.created_at)}</span>
                  </div>
                  <p className="moment-text">{item.content}</p>

                  <div className="moment-actions">
                    <button
                      type="button"
                      className={`moment-action ${liked ? "is-liked" : ""}`}
                      onClick={() => toggleLike(item)}
                    >
                      {liked ? "♥" : "♡"} {item.message_likes.length}
                    </button>
                    <button
                      type="button"
                      className="moment-action"
                      onClick={() => setReplyTo(replyTo === item.id ? null : item.id)}
                    >
                      评论 {item.message_replies.length > 0 ? item.message_replies.length : ""}
                    </button>
                    {canDelete(item.visitor_id) && (
                      <button
                        type="button"
                        className="moment-action moment-delete"
                        onClick={() => deleteRow("messages", item.id)}
                      >
                        删除
                      </button>
                    )}
                  </div>

                  {item.message_replies.length > 0 && (
                    <div className="moment-comments">
                      {item.message_replies.map((r) => (
                        <div className="moment-comment" key={r.id}>
                          <span>
                            <b>{r.name}</b>
                            {r.content}
                          </span>
                          {canDelete(r.visitor_id) && (
                            <button
                              type="button"
                              onClick={() => deleteRow("message_replies", r.id)}
                              aria-label="删除评论"
                            >
                              ×
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {replyTo === item.id && (
                    <div className="moment-reply-form">
                      <textarea
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="评论一句…"
                        maxLength={200}
                        rows={1}
                      />
                      <button
                        type="button"
                        className="moments-mini"
                        onClick={() => submitReply(item.id)}
                      >
                        发送
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
