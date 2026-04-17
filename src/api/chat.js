import { apiFetch } from "./client";

export const createChatSession = (userId, title) =>
  apiFetch("/chat/session", { method: "POST", body: JSON.stringify({ userId, title }) });

export const sendChatMessage = (sessionId, userId, message) =>
  apiFetch("/chat/message", { method: "POST", body: JSON.stringify({ sessionId, userId, message }) });
