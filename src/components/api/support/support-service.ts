import { http } from '../../utils/axios-config';
import type {
  ConversationMessage,
  HelpCategory,
  SupportAttachment,
  SupportConversation,
  SupportTicket,
  TicketPriority,
  TicketStatus,
} from '../../types/support.type';

interface ApiRes<T> {
  success: boolean;
  message?: string;
  data: T;
  meta?: {
    totalItems: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const supportService = {
  getCategories: async (): Promise<HelpCategory[]> => {
    const res = await http.get<ApiRes<HelpCategory[]>>('/support/categories');
    return res.data?.data || [];
  },

  uploadAttachments: async (files: File[]): Promise<SupportAttachment[]> => {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    const res = await http.post<ApiRes<{ attachments: SupportAttachment[] }>>(
      '/support/upload-attachments',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return res.data?.data?.attachments || [];
  },

  createTicket: async (payload: {
    subject: string;
    categoryId: string;
    relatedOrderId?: string | null;
    description: string;
    attachments?: SupportAttachment[];
    priority?: TicketPriority;
  }): Promise<SupportTicket> => {
    const res = await http.post<ApiRes<SupportTicket>>('/support/tickets', payload);
    return res.data.data;
  },

  getMyTickets: async (params?: {
    status?: TicketStatus | 'ALL';
    search?: string;
    page?: number;
    limit?: number;
  }) => {
    const res = await http.get<ApiRes<SupportTicket[]>>('/support/tickets/me', {
      params,
    });
    return {
      tickets: res.data?.data || [],
      meta: res.data?.meta || { totalItems: 0, page: 1, limit: 10, totalPages: 1 },
    };
  },

  getMyTicketDetail: async (
    id: string
  ): Promise<{ ticket: SupportTicket; messages: ConversationMessage[]; hasMore: boolean }> => {
    const res = await http.get<
      ApiRes<{ ticket: SupportTicket; messages: ConversationMessage[]; hasMore: boolean }>
    >(`/support/tickets/${id}`);
    return res.data.data;
  },

  sendTicketMessage: async (
    ticketId: string,
    payload: {
      message?: string;
      attachments?: SupportAttachment[];
      clientMessageId?: string;
    }
  ): Promise<ConversationMessage> => {
    const res = await http.post<ApiRes<ConversationMessage>>(
      `/support/tickets/${ticketId}/messages`,
      payload
    );
    return res.data.data;
  },

  closeMyTicket: async (id: string): Promise<SupportTicket> => {
    const res = await http.patch<ApiRes<SupportTicket>>(`/support/tickets/${id}/close`);
    return res.data.data;
  },

  reopenMyTicket: async (id: string): Promise<SupportTicket> => {
    const res = await http.patch<ApiRes<SupportTicket>>(`/support/tickets/${id}/reopen`);
    return res.data.data;
  },

  createOrGetLiveChat: async (initialMessage?: string): Promise<SupportConversation> => {
    const res = await http.post<ApiRes<SupportConversation>>('/support/conversations', {
      initialMessage,
    });
    return res.data.data;
  },

  getMyLiveChat: async (): Promise<SupportConversation | null> => {
    const res = await http.get<ApiRes<SupportConversation | null>>('/support/conversations/me');
    return res.data?.data || null;
  },

  getConversationMessages: async (
    conversationId: string,
    params?: { limit?: number; before?: string }
  ): Promise<{
    messages: ConversationMessage[];
    hasMore: boolean;
    oldestCursor: string | null;
  }> => {
    const res = await http.get<
      ApiRes<{
        messages: ConversationMessage[];
        hasMore: boolean;
        oldestCursor: string | null;
      }>
    >(`/support/conversations/${conversationId}/messages`, { params });
    return res.data.data;
  },

  sendConversationMessage: async (
    conversationId: string,
    payload: {
      message?: string;
      attachments?: SupportAttachment[];
      clientMessageId?: string;
    }
  ): Promise<ConversationMessage> => {
    const res = await http.post<ApiRes<ConversationMessage>>(
      `/support/conversations/${conversationId}/messages`,
      payload
    );
    return res.data.data;
  },

  markConversationRead: async (conversationId: string): Promise<{ conversationId: string }> => {
    const res = await http.patch<ApiRes<{ conversationId: string }>>(
      `/support/conversations/${conversationId}/read`
    );
    return res.data.data;
  },
};
