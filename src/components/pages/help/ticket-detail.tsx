import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Loader2,
  Lock,
  Paperclip,
  RotateCcw,
  Send,
  X,
} from "lucide-react";
import { supportService } from "../../api/support/support-service";
import {
  supportKeys,
  useCloseMyTicket,
  useMyTicketDetail,
  useReopenMyTicket,
  useSendTicketMessage,
  type TicketDetailCache,
} from "../../hooks/support";
import { useSupportSocket } from "../../utils/support-socket";
import type {
  ConversationMessage,
  SupportAttachment,
  SupportTicket,
} from "../../types/support.type";

export default function TicketDetailPage() {
  const { t, i18n } = useTranslation("help");
  const dateLocale = i18n.resolvedLanguage?.startsWith("en") ? "en-US" : "vi-VN";
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const { data, isLoading, error: queryError } = useMyTicketDetail(id);
  const ticket = data?.ticket ?? null;
  const messages = data?.messages ?? [];
  const error = queryError
    ? (queryError as any)?.response?.data?.message || t("ticketDetail.loadError")
    : null;

  const sendMessageMutation = useSendTicketMessage(id || "");
  const closeTicketMutation = useCloseMyTicket(id || "");
  const reopenTicketMutation = useReopenMyTicket(id || "");

  const [replyText, setReplyText] = useState("");
  const [attachments, setAttachments] = useState<SupportAttachment[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const isSending = sendMessageMutation.isPending;

  const { socket } = useSupportSocket(ticket?.conversation);

  useEffect(() => {
    if (!socket || !ticket?.conversation || !id) return;
    const handleNewMessage = (payload: {
      conversationId: string;
      message: ConversationMessage;
    }) => {
      if (payload.conversationId !== ticket.conversation) return;
      if (payload.message.isInternalNote) return;
      queryClient.setQueryData<TicketDetailCache>(supportKeys.ticketDetail(id), (old) => {
        if (!old) return old;
        const exists = old.messages.some(
          (m) =>
            m._id === payload.message._id ||
            (payload.message.clientMessageId &&
              m.clientMessageId === payload.message.clientMessageId)
        );
        if (exists) return old;
        return { ...old, messages: [...old.messages, payload.message] };
      });
    };

    const handleTicketUpdated = (updated: SupportTicket) => {
      if (updated._id === ticket._id) {
        queryClient.setQueryData<TicketDetailCache>(supportKeys.ticketDetail(id), (old) =>
          old ? { ...old, ticket: updated } : old
        );
      }
    };

    socket.on("new_message", handleNewMessage);
    socket.on("ticket_updated", handleTicketUpdated);
    return () => {
      socket.off("new_message", handleNewMessage);
      socket.off("ticket_updated", handleTicketUpdated);
    };
  }, [socket, ticket?._id, ticket?.conversation, id, queryClient]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;

    try {
      setIsUploading(true);
      const uploaded = await supportService.uploadAttachments(files.slice(0, 5));
      setAttachments((prev) => [...prev, ...uploaded].slice(0, 5));
    } finally {
      setIsUploading(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || (!replyText.trim() && attachments.length === 0) || isSending) return;

    const clientMessageId = `tkt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    await sendMessageMutation.mutateAsync({
      message: replyText.trim(),
      attachments,
      clientMessageId,
    });
    setReplyText("");
    setAttachments([]);
  };

  const handleToggleTicketStatus = async () => {
    if (!id || !ticket) return;
    if (ticket.status === "CLOSED" || ticket.status === "RESOLVED") {
      await reopenTicketMutation.mutateAsync();
    } else {
      await closeTicketMutation.mutateAsync();
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 size={28} className="animate-spin text-brand-500" />
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {error || t("ticketDetail.notFound")}
        </div>
        <Link to="/account/support" className="mt-4 inline-block text-sm text-brand-600 hover:underline">
          {t("ticketDetail.backToList")}
        </Link>
      </div>
    );
  }

  const isClosed = ticket.status === "CLOSED";
  const canReopen = ticket.status === "CLOSED" || ticket.status === "RESOLVED";

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/account/support"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-brand-600"
        >
          <ArrowLeft size={16} />
          <span>{t("ticketDetail.backToMySupport")}</span>
        </Link>

        <button
          type="button"
          onClick={handleToggleTicketStatus}
          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
        >
          {canReopen ? <RotateCcw size={14} /> : <Lock size={14} />}
          <span>{canReopen ? t("ticketDetail.reopenTicket") : t("ticketDetail.closeTicket")}</span>
        </button>
      </div>

      {/* Ticket Info Card */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="font-mono text-xs font-bold text-brand-600">
              {ticket.ticketNumber}
            </span>
            <h1 className="mt-1 text-xl font-bold text-gray-900">{ticket.subject}</h1>
          </div>
          <span className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-600">
            {t(`mySupport.status.${ticket.status}`, { defaultValue: ticket.status })}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-gray-100 pt-4 text-xs text-gray-500">
          <div>
            <span className="block text-gray-400">{t("ticketDetail.category")}</span>
            <b className="text-gray-800">
              {typeof ticket.category === "object" ? ticket.category.name : "-"}
            </b>
          </div>
          <div>
            <span className="block text-gray-400">{t("ticketDetail.priority")}</span>
            <b className="text-gray-800">{t(`mySupport.priority.${ticket.priority}`, { defaultValue: ticket.priority })}</b>
          </div>
          <div>
            <span className="block text-gray-400">{t("ticketDetail.createdAt")}</span>
            <b className="text-gray-800">
              {new Date(ticket.createdAt).toLocaleDateString(dateLocale)}
            </b>
          </div>
          <div>
            <span className="block text-gray-400">{t("ticketDetail.order")}</span>
            <b className="text-gray-800">
              {ticket.relatedOrder?.orderCode || t("ticketDetail.noOrder")}
            </b>
          </div>
        </div>
      </div>

      {/* Conversation Thread */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 space-y-4">
        <h2 className="text-base font-bold text-gray-900">{t("ticketDetail.threadTitle")}</h2>

        <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
          {messages.map((m) => {
            const isUser = m.senderRole === "USER";
            return (
              <div
                key={m._id}
                className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                    isUser
                      ? "bg-brand-500 text-white rounded-br-sm"
                      : "bg-gray-100 text-gray-800 rounded-bl-sm"
                  }`}
                >
                  {m.message && <p className="whitespace-pre-wrap">{m.message}</p>}
                  {m.attachments?.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {m.attachments.map((a, idx) => (
                        <a
                          key={idx}
                          href={a.url}
                          target="_blank"
                          rel="noreferrer"
                          className="block text-xs underline"
                        >
                          {a.name || t("ticketDetail.attachmentDefault")}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
                <span className="mt-1 text-[10px] text-gray-400">
                  {isUser ? t("ticketDetail.senderYou") : t("ticketDetail.senderAdmin")} ·{" "}
                  {new Date(m.createdAt).toLocaleString(dateLocale)}
                  {isUser && (m.isRead ? ` ${t("ticketDetail.readStatus")}` : "")}
                </span>
              </div>
            );
          })}
        </div>

        {!isClosed ? (
          <form onSubmit={handleSendReply} className="border-t border-gray-100 pt-4 space-y-3">
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {attachments.map((att, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs"
                  >
                    <span className="max-w-[140px] truncate">{att.name}</span>
                    <button
                      type="button"
                      onClick={() => setAttachments((p) => p.filter((_, i) => i !== idx))}
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <textarea
              rows={3}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={t("ticketDetail.replyPlaceholder")}
              className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
            />

            <div className="flex items-center justify-between">
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-gray-600 hover:text-brand-600">
                {isUploading ? <Loader2 size={14} className="animate-spin" /> : <Paperclip size={14} />}
                <span>{t("ticketDetail.attachFile")}</span>
                <input type="file" multiple onChange={handleFileChange} className="hidden" />
              </label>

              <button
                type="submit"
                disabled={isSending || isUploading || (!replyText.trim() && attachments.length === 0)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-500 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
              >
                {isSending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                <span>{t("ticketDetail.sendReply")}</span>
              </button>
            </div>
          </form>
        ) : (
          <p className="border-t border-gray-100 pt-3 text-center text-xs text-gray-500">
            {t("ticketDetail.closedNotice")}
          </p>
        )}
      </div>
    </div>
  );
}
