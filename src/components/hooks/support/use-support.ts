import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supportService } from '../../api/support/support-service';
import { supportKeys, type MyTicketsParams } from './support.keys';
import type {
  ConversationMessage,
  SupportAttachment,
  SupportConversation,
  SupportTicket,
  TicketPriority,
} from '../../types/support.type';

export interface ConversationMessagesCache {
  messages: ConversationMessage[];
  hasMore: boolean;
  oldestCursor: string | null;
}

export interface TicketDetailCache {
  ticket: SupportTicket;
  messages: ConversationMessage[];
  hasMore: boolean;
}

function appendUniqueMessage(
  list: ConversationMessage[],
  incoming: ConversationMessage
): ConversationMessage[] {
  const exists = list.some(
    (m) =>
      m._id === incoming._id ||
      (incoming.clientMessageId && m.clientMessageId === incoming.clientMessageId)
  );
  return exists ? list : [...list, incoming];
}

// ── Categories ──
export function useHelpCategories() {
  return useQuery({
    queryKey: supportKeys.categories(),
    queryFn: () => supportService.getCategories(),
    staleTime: 1000 * 60 * 10,
  });
}

// ── Tickets ──
export function useMyTickets(params: MyTicketsParams = {}) {
  return useQuery({
    queryKey: supportKeys.ticketList(params),
    queryFn: () => supportService.getMyTickets(params),
    placeholderData: (previousData) => previousData,
  });
}

export function useMyTicketDetail(id?: string) {
  return useQuery<TicketDetailCache>({
    queryKey: supportKeys.ticketDetail(id || ''),
    queryFn: () => supportService.getMyTicketDetail(id!),
    enabled: Boolean(id),
  });
}

export function useCreateTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: {
      subject: string;
      categoryId: string;
      relatedOrderId?: string | null;
      description: string;
      attachments?: SupportAttachment[];
      priority?: TicketPriority;
    }) => supportService.createTicket(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: supportKeys.tickets() });
    },
  });
}

export function useSendTicketMessage(ticketId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: {
      message?: string;
      attachments?: SupportAttachment[];
      clientMessageId?: string;
    }) => supportService.sendTicketMessage(ticketId, payload),
    onSuccess: (sent) => {
      queryClient.setQueryData<TicketDetailCache>(
        supportKeys.ticketDetail(ticketId),
        (old) => {
          if (!old) return old;
          return {
            ...old,
            messages: appendUniqueMessage(old.messages, sent),
          };
        }
      );
      queryClient.invalidateQueries({ queryKey: supportKeys.tickets() });
    },
  });
}

export function useCloseMyTicket(ticketId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => supportService.closeMyTicket(ticketId),
    onSuccess: (updated) => {
      queryClient.setQueryData<TicketDetailCache>(
        supportKeys.ticketDetail(ticketId),
        (old) => (old ? { ...old, ticket: updated } : old)
      );
      queryClient.invalidateQueries({ queryKey: supportKeys.tickets() });
    },
  });
}

export function useReopenMyTicket(ticketId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => supportService.reopenMyTicket(ticketId),
    onSuccess: (updated) => {
      queryClient.setQueryData<TicketDetailCache>(
        supportKeys.ticketDetail(ticketId),
        (old) => (old ? { ...old, ticket: updated } : old)
      );
      queryClient.invalidateQueries({ queryKey: supportKeys.tickets() });
    },
  });
}

// ── Live Chat ──
export function useMyLiveChat() {
  return useQuery<SupportConversation>({
    queryKey: supportKeys.liveChat(),
    queryFn: async () => {
      const existing = await supportService.getMyLiveChat();
      if (existing) return existing;
      return supportService.createOrGetLiveChat();
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function useConversationMessages(conversationId?: string) {
  return useQuery<ConversationMessagesCache>({
    queryKey: supportKeys.messages(conversationId || ''),
    queryFn: () =>
      supportService.getConversationMessages(conversationId!, { limit: 20 }),
    enabled: Boolean(conversationId),
  });
}

export function useSendConversationMessage(conversationId?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: {
      message?: string;
      attachments?: SupportAttachment[];
      clientMessageId?: string;
    }) => supportService.sendConversationMessage(conversationId!, payload),
    onSuccess: (sent) => {
      if (!conversationId) return;
      queryClient.setQueryData<ConversationMessagesCache>(
        supportKeys.messages(conversationId),
        (old) => {
          if (!old) {
            return { messages: [sent], hasMore: false, oldestCursor: sent.createdAt };
          }
          return {
            ...old,
            messages: appendUniqueMessage(old.messages, sent),
          };
        }
      );
    },
  });
}

export function useMarkConversationRead() {
  return useMutation({
    mutationFn: (conversationId: string) =>
      supportService.markConversationRead(conversationId),
  });
}
