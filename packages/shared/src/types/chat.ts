import type { ChatMessage, ConversationSession } from "../contracts/chat.js";

export type ConversationStatus = ConversationSession["status"];
export type MessageRole = ChatMessage["role"];
export type MessageStatus = ChatMessage["status"];
export type FallbackReason = ChatMessage["fallbackReason"];
