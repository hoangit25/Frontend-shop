import type { TicketStatus } from '../../types/support.type';

export interface MyTicketsParams {
  status?: TicketStatus | 'ALL';
  search?: string;
  page?: number;
  limit?: number;
}

export const supportKeys = {
  all: ['support'] as const,
  categories: () => [...supportKeys.all, 'categories'] as const,
  tickets: () => [...supportKeys.all, 'tickets'] as const,
  ticketList: (params: MyTicketsParams) => [...supportKeys.tickets(), 'list', params] as const,
  ticketDetail: (id: string) => [...supportKeys.tickets(), 'detail', id] as const,
  liveChat: () => [...supportKeys.all, 'live-chat'] as const,
  messages: (conversationId: string) =>
    [...supportKeys.all, 'messages', conversationId] as const,
};
