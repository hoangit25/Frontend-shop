import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent, KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Check,
  Image as ImageIcon,
  Paperclip,
  Send,
  Users,
  Menu,
  Loader2,
  X,
  Wifi,
  WifiOff,
} from "lucide-react";
import { supportService } from "../../api/support/support-service";
import {
  supportKeys,
  useConversationMessages,
  useMarkConversationRead,
  useMyLiveChat,
  useSendConversationMessage,
  type ConversationMessagesCache,
} from "../../hooks/support";
import { useSupportSocket } from "../../utils/support-socket";
import type {
  ConversationMessage,
  SupportAttachment,
  SupportConversation,
} from "../../types/support.type";

const AGENT_AVATAR = "/local-assets/asset_aa7c9750ef62481573cc2e08.png";
const HEADER_AVATAR = "/local-assets/asset_13fc546edaf72e2d6eb73e3d.png";

export const ChatDashboard = () => {
  const { t, i18n } = useTranslation("help");
  const dateLocale = i18n.resolvedLanguage?.startsWith("en") ? "en-US" : "vi-VN";
  const formatMsgTime = (iso: string) =>
    new Date(iso).toLocaleTimeString(dateLocale, {
      hour: "2-digit",
      minute: "2-digit",
    });

  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    data: conversation = null,
    isLoading: isLoadingConv,
    error: convError,
  } = useMyLiveChat();

  const {
    data: messagesData,
    isLoading: isLoadingMsgs,
    error: msgsError,
  } = useConversationMessages(conversation?._id);

  const messages = messagesData?.messages ?? [];
  const hasMore = messagesData?.hasMore ?? false;
  const oldestCursor = messagesData?.oldestCursor ?? null;

  const sendMessageMutation = useSendConversationMessage(conversation?._id);
  const markReadMutation = useMarkConversationRead();

  const isLoading = isLoadingConv || isLoadingMsgs;
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const isSending = sendMessageMutation.isPending;
  const [isUploading, setIsUploading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const error =
    actionError ||
    ((convError || msgsError) as any)?.response?.data?.message ||
    (convError || msgsError ? t("chat.connectError") : null);

  const [inputValue, setInputValue] = useState("");
  const [pendingAttachments, setPendingAttachments] = useState<SupportAttachment[]>([]);
  const [showSidebar, setShowSidebar] = useState(false);
  const [isAdminTyping, setIsAdminTyping] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { socket, isConnected, isAdminOnline } = useSupportSocket(conversation?._id);

  // Auto scroll to bottom on initial load & new incoming message
  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, []);

  useEffect(() => {
    if (!isLoading && !isLoadingMore) {
      scrollToBottom();
    }
  }, [messages.length, isLoading, isLoadingMore, scrollToBottom]);

  // Listen to Socket.IO realtime events & update TanStack Query cache
  useEffect(() => {
    if (!socket || !conversation?._id) return;
    const convId = conversation._id;

    const handleNewMessage = (payload: {
      conversationId: string;
      message: ConversationMessage;
    }) => {
      if (payload.conversationId !== convId) return;
      if (payload.message.isInternalNote) return;

      queryClient.setQueryData<ConversationMessagesCache>(
        supportKeys.messages(convId),
        (old) => {
          if (!old) {
            return {
              messages: [payload.message],
              hasMore: false,
              oldestCursor: payload.message.createdAt,
            };
          }
          const exists = old.messages.some(
            (m) =>
              m._id === payload.message._id ||
              (payload.message.clientMessageId &&
                m.clientMessageId === payload.message.clientMessageId)
          );
          if (exists) return old;
          return { ...old, messages: [...old.messages, payload.message] };
        }
      );

      if (payload.message.senderRole === "ADMIN") {
        markReadMutation.mutate(convId);
      }
    };

    const handleTyping = (payload: {
      conversationId: string;
      senderRole: "USER" | "ADMIN";
      isTyping: boolean;
    }) => {
      if (payload.conversationId === convId && payload.senderRole === "ADMIN") {
        setIsAdminTyping(payload.isTyping);
      }
    };

    const handleMessagesRead = (payload: {
      conversationId: string;
      readerRole: "USER" | "ADMIN";
    }) => {
      if (payload.conversationId === convId && payload.readerRole === "ADMIN") {
        queryClient.setQueryData<ConversationMessagesCache>(
          supportKeys.messages(convId),
          (old) => {
            if (!old) return old;
            return {
              ...old,
              messages: old.messages.map((m) =>
                m.senderRole === "USER" ? { ...m, isRead: true } : m
              ),
            };
          }
        );
      }
    };

    const handleConvUpdated = (updated: SupportConversation) => {
      if (updated._id === convId) {
        queryClient.setQueryData<SupportConversation>(supportKeys.liveChat(), updated);
      }
    };

    socket.on("new_message", handleNewMessage);
    socket.on("typing", handleTyping);
    socket.on("messages_read", handleMessagesRead);
    socket.on("conversation_updated", handleConvUpdated);

    return () => {
      socket.off("new_message", handleNewMessage);
      socket.off("typing", handleTyping);
      socket.off("messages_read", handleMessagesRead);
      socket.off("conversation_updated", handleConvUpdated);
    };
  }, [socket, conversation?._id, queryClient]);

  // Load older messages when scrolling to top
  const handleScroll = async () => {
    if (!scrollRef.current || !hasMore || isLoadingMore || !conversation?._id || !oldestCursor) {
      return;
    }
    if (scrollRef.current.scrollTop <= 40) {
      const prevHeight = scrollRef.current.scrollHeight;
      const convId = conversation._id;
      try {
        setIsLoadingMore(true);
        const res = await supportService.getConversationMessages(convId, {
          limit: 20,
          before: oldestCursor,
        });
        queryClient.setQueryData<ConversationMessagesCache>(
          supportKeys.messages(convId),
          (old) => ({
            messages: [...res.messages, ...(old?.messages ?? [])],
            hasMore: res.hasMore,
            oldestCursor: res.oldestCursor,
          })
        );
        requestAnimationFrame(() => {
          if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight - prevHeight;
          }
        });
      } finally {
        setIsLoadingMore(false);
      }
    }
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;

    try {
      setIsUploading(true);
      const uploaded = await supportService.uploadAttachments(files.slice(0, 5));
      setPendingAttachments((prev) => [...prev, ...uploaded].slice(0, 5));
    } catch {
      setActionError(t("chat.uploadError"));
    } finally {
      setIsUploading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!conversation?._id || isSending) return;
    const text = inputValue.trim();
    if (!text && pendingAttachments.length === 0) return;

    const clientMessageId = `cli_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    try {
      setActionError(null);
      await sendMessageMutation.mutateAsync({
        message: text,
        attachments: pendingAttachments,
        clientMessageId,
      });

      setInputValue("");
      setPendingAttachments([]);
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
      if (socket) {
        socket.emit("typing", { conversationId: conversation._id, isTyping: false });
      }
    } catch (err: any) {
      setActionError(err?.response?.data?.message || t("chat.sendError"));
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleTextareaChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;

    if (socket && conversation?._id) {
      socket.emit("typing", { conversationId: conversation._id, isTyping: true });
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit("typing", { conversationId: conversation._id, isTyping: false });
      }, 1500);
    }
  };

  const assignedName =
    (conversation?.assignedTo as any)?.fullName || t("chat.defaultTeamName");
  const isResolved = conversation?.status === "RESOLVED" || conversation?.status === "CLOSED";

  return (
    <div className="mx-auto flex h-[100dvh] w-full max-w-[1440px] overflow-hidden border border-gray-200 bg-white shadow-xl">
      {/* SIDEBAR */}
      <aside
        className={`fixed inset-0 z-40 flex w-full flex-col border-r border-gray-200 bg-gray-50 transition-transform duration-300 md:relative md:inset-auto md:z-auto md:w-[290px] md:min-w-[290px] lg:w-[350px] lg:min-w-[350px] md:translate-x-0 ${
          showSidebar ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="flex min-h-[76px] items-center gap-4 px-5 py-4 lg:px-6 border-b border-gray-200">
          <button
            type="button"
            onClick={() => navigate("/help")}
            className="rounded-lg p-1 text-gray-600 transition hover:bg-gray-200"
            aria-label={t("chat.backAria")}
          >
            <ArrowLeft size={21} />
          </button>
          <h1 className="text-xl font-bold tracking-tight text-gray-800 lg:text-2xl">
            {t("chat.sidebarTitle")}
          </h1>
        </div>

        <div className="flex-1 overflow-y-auto">
          <button
            type="button"
            onClick={() => setShowSidebar(false)}
            className="flex w-full cursor-pointer items-center gap-3 border-l-4 border-brand-500 bg-white px-4 py-4 text-left transition hover:bg-brand-50/50 lg:gap-4 lg:px-6"
          >
            <div className="relative shrink-0">
              <img
                src={AGENT_AVATAR}
                alt="Support"
                className="h-11 w-11 rounded-full object-cover lg:h-12 lg:w-12"
              />
              <span
                className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${
                  isConnected ? "bg-green-500" : "bg-amber-400"
                }`}
              />
            </div>

            <div className="flex min-w-0 flex-1 flex-col justify-center">
              <h3 className="truncate text-sm font-semibold text-gray-900">
                {t("chat.liveChatPrefix", { name: assignedName })}
              </h3>
              <p className="mb-1 mt-1 text-xs text-gray-500">
                {isConnected ? t("chat.realtimeConnected") : t("chat.syncing")}
              </p>
              <p className="truncate text-xs font-medium text-gray-600">
                {conversation?.lastMessage || t("chat.startConversation")}
              </p>
            </div>
          </button>
        </div>
      </aside>

      {/* MAIN CHAT */}
      <main className="flex min-w-0 flex-1 flex-col bg-white">
        {/* HEADER */}
        <header className="flex min-h-[76px] items-center justify-between gap-2 border-b border-gray-200 px-3 py-3 sm:px-5 md:min-h-[90px] md:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3 lg:gap-4">
            <button
              type="button"
              onClick={() => setShowSidebar(true)}
              className="flex shrink-0 items-center justify-center rounded-lg p-2 text-gray-600 transition hover:bg-gray-100 md:hidden"
              aria-label={t("chat.openConversationsAria")}
            >
              <Menu size={21} />
            </button>

            <div className="relative shrink-0">
              <img
                src={HEADER_AVATAR}
                alt={assignedName}
                className="h-10 w-10 rounded-full object-cover sm:h-12 sm:w-12"
              />
              <span
                className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${
                  isConnected ? "bg-green-500" : "bg-amber-400"
                }`}
              />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                {isConnected ? (
                  <>
                    <Wifi size={12} className="text-green-600" />
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-green-600 sm:text-xs">
                      {isAdminOnline ? t("chat.agentOnline") : t("chat.connected")}
                    </span>
                  </>
                ) : (
                  <>
                    <WifiOff size={12} className="text-amber-500" />
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-600 sm:text-xs">
                      {t("chat.reconnecting")}
                    </span>
                  </>
                )}
              </div>

              <h2 className="truncate text-base font-bold text-gray-900 sm:text-lg lg:text-xl">
                {assignedName}
              </h2>

              <div className="mt-0.5 inline-flex items-center gap-1 rounded bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600 sm:text-xs">
                <Users size={11} />
                <span>{t("chat.supportTeamBadge")}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                isResolved
                  ? "border-green-200 bg-green-50 text-green-700"
                  : "border-brand-200 bg-brand-50 text-brand-600"
              }`}
            >
              <Check size={13} />
              <span>{isResolved ? t("chat.resolved") : t("chat.supporting")}</span>
            </span>
          </div>
        </header>

        {/* MESSAGE AREA */}
        <section
          ref={scrollRef}
          onScroll={handleScroll}
          className="chat-scrollbar min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-5 sm:py-5 md:px-6 lg:px-8 space-y-4"
        >
          {isLoadingMore && (
            <div className="flex justify-center py-2">
              <Loader2 size={18} className="animate-spin text-brand-500" />
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}

          {isLoading ? (
            <div className="flex h-full items-center justify-center">
              <Loader2 size={28} className="animate-spin text-brand-500" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-gray-400">
              <p className="text-sm font-medium text-gray-600">
                {t("chat.emptyTitle")}
              </p>
              <p className="mt-1 text-xs">
                {t("chat.emptySubtitle")}
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.senderRole === "USER";
              return (
                <div
                  key={msg._id}
                  className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[80%] sm:max-w-[65%] rounded-2xl px-4 py-2.5 text-sm shadow-xs ${
                      isUser
                        ? "bg-brand-500 text-white rounded-br-sm"
                        : "bg-gray-100 text-gray-800 rounded-bl-sm"
                    }`}
                  >
                    {msg.message && <p className="whitespace-pre-wrap">{msg.message}</p>}
                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="mt-2 space-y-1.5">
                        {msg.attachments.map((att, idx) =>
                          att.mimeType?.startsWith("image/") ? (
                            <a
                              key={idx}
                              href={att.url}
                              target="_blank"
                              rel="noreferrer"
                              className="block"
                            >
                              <img
                                src={att.url}
                                alt={att.name || "attachment"}
                                className="max-h-48 rounded-lg object-cover"
                              />
                            </a>
                          ) : (
                            <a
                              key={idx}
                              href={att.url}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1.5 underline text-xs"
                            >
                              <Paperclip size={12} />
                              <span>{att.name || t("chat.attachmentDefault")}</span>
                            </a>
                          )
                        )}
                      </div>
                    )}
                  </div>
                  <span className="mt-1 text-[10px] text-gray-400">
                    {formatMsgTime(msg.createdAt)}
                    {isUser && (msg.isRead ? ` ${t("chat.read")}` : ` ${t("chat.sent")}`)}
                  </span>
                </div>
              );
            })
          )}

          {isAdminTyping && (
            <div className="flex items-center gap-2 text-xs text-gray-400 italic">
              <span>{t("chat.adminTyping")}</span>
            </div>
          )}
        </section>

        {/* COMPOSER */}
        <footer className="border-t border-gray-200 bg-white px-3 py-3 sm:px-5 md:px-6">
          {pendingAttachments.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-2">
              {pendingAttachments.map((att, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs"
                >
                  <span className="max-w-[140px] truncate">{att.name || t("chat.fileDefault")}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setPendingAttachments((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="text-gray-400 hover:text-red-500"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-end gap-2">
            <label className="cursor-pointer rounded-lg p-2 text-gray-500 hover:bg-gray-100">
              {isUploading ? (
                <Loader2 size={18} className="animate-spin text-brand-500" />
              ) : (
                <ImageIcon size={18} />
              )}
              <input
                type="file"
                accept="image/*,.pdf,.doc,.docx"
                multiple
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            <textarea
              ref={textareaRef}
              rows={1}
              value={inputValue}
              onChange={handleTextareaChange}
              onKeyDown={handleKeyDown}
              placeholder={t("chat.inputPlaceholder")}
              className="max-h-[120px] flex-1 resize-none rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:bg-white"
            />

            <button
              type="button"
              onClick={handleSendMessage}
              disabled={isSending || isUploading || (!inputValue.trim() && pendingAttachments.length === 0)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white transition hover:bg-brand-600 disabled:opacity-50"
              aria-label={t("chat.sendAria")}
            >
              {isSending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            </button>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default ChatDashboard;
