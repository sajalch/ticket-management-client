import api from "./api";
import type { Comment, Ticket, TicketInput, TicketStats } from "../types";

type Envelope<T> = {
  success: boolean;
  data: T;
  pagination?: { page: number; limit: number; total: number; pages: number };
};

export async function getTickets(params?: Record<string, string | number>) {
  const { data } = await api.get<Envelope<Ticket[]>>("/tickets/", { params });
  return data.data;
}
export async function getTicket(id: string) {
  const { data } = await api.get<Envelope<Ticket>>(`/tickets/${id}`);
  return data.data;
}
export async function createTicket(payload: TicketInput) {
  const { data } = await api.post<Envelope<Ticket>>("/tickets/", payload);
  return data.data;
}
export async function updateTicket(id: string, payload: Partial<TicketInput>) {
  const { data } = await api.patch<Envelope<Ticket>>(`/tickets/${id}`, payload);
  return data.data;
}
export async function deleteTicket(id: string) {
  const { data } = await api.delete(`/tickets/${id}`);
  return data;
}
export async function getStats() {
  const { data } = await api.get<Envelope<TicketStats>>("/tickets/stats");
  return data.data;
}
export async function getComments(id: string) {
  const { data } = await api.get<Envelope<Comment[]>>(
    `/tickets/${id}/comments`,
  );
  return data.data;
}
export async function addComment(
  id: string,
  payload: { author: string; message: string },
) {
  const { data } = await api.post<Envelope<Comment>>(
    `/tickets/${id}/comments`,
    payload,
  );
  return data.data;
}
