import crypto from "node:crypto";

function toIsoDateFromUnix(seconds) {
  return new Date(Number(seconds) * 1000).toISOString();
}

function makeDisplayName(from) {
  const first = from?.first_name || "";
  const last = from?.last_name || "";
  return `${first} ${last}`.trim() || from?.username || "";
}

export function normalizeCustomMessage(payload) {
  if (!payload?.messageId) {
    throw new Error("messageId is required");
  }

  const groupRef = payload.groupId || payload.telegramChatId;

  if (!groupRef) {
    throw new Error("groupId or telegramChatId is required");
  }

  const hasPhoto = Boolean(payload.hasPhoto || (Array.isArray(payload.photoIds) && payload.photoIds.length > 0));
  const sourceGroupKey = payload.groupId || payload.telegramChatId;

  return {
    id: crypto.randomUUID(),
    source: "custom",
    messageId: String(payload.messageId),
    sourceKey: `${sourceGroupKey}:${payload.messageId}`,
    groupId: payload.groupId || null,
    telegramChatId: payload.telegramChatId ? String(payload.telegramChatId) : null,
    groupName: payload.groupName || null,
    chatType: payload.chatType || "custom",
    caption: payload.caption || "",
    text: payload.text || payload.caption || "",
    hasPhoto,
    photoIds: Array.isArray(payload.photoIds) ? payload.photoIds.map(String) : [],
    sentAt: payload.sentAt || new Date().toISOString(),
    originLink: payload.originLink || null,
    author: {
      telegramUserId: payload.author?.telegramUserId ? String(payload.author.telegramUserId) : null,
      username: payload.author?.username || null,
      displayName: payload.author?.displayName || null
    }
  };
}

export function normalizeTelegramUpdate(update) {
  const message = update?.message;

  if (!message?.message_id || !message?.chat?.id) {
    throw new Error("Telegram update.message.message_id and update.message.chat.id are required");
  }

  return {
    id: crypto.randomUUID(),
    source: "telegram",
    messageId: String(message.message_id),
    sourceKey: `${message.chat.id}:${message.message_id}`,
    groupId: null,
    telegramChatId: String(message.chat.id),
    groupName: message.chat.title || null,
    chatType: message.chat.type || null,
    caption: message.caption || "",
    text: message.text || message.caption || "",
    hasPhoto: Array.isArray(message.photo) && message.photo.length > 0,
    photoIds: Array.isArray(message.photo) ? message.photo.map((item) => String(item.file_id || item.file_unique_id || "")) : [],
    sentAt: typeof message.date === "number" ? toIsoDateFromUnix(message.date) : new Date().toISOString(),
    originLink: null,
    author: {
      telegramUserId: message.from?.id ? String(message.from.id) : null,
      username: message.from?.username || null,
      displayName: makeDisplayName(message.from)
    }
  };
}
