export interface User {
  _id: string;
  name: string;
  email: string;
  role: "Admin" | "Member";
  isActive: boolean;
}
export type TicketStatus = "Open" | "In Progress" | "Resolved" | "Closed";
export type TicketPriority = "Low" | "Medium" | "High" | "Critical";
export type TicketCategory = "Technical" | "Network" | "Hardware" | "Software";

export interface Ticket {
  _id: string;
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  assignedTo: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  ticketId: string;
  author: string;
  message: string;
  createdAt: string;
  updatedAt: string;
}

export interface TicketInput {
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status?: TicketStatus;
  assignedTo?: string;
  createdBy?: string;
}

export interface TicketStats {
  byStatus: Array<{ _id: TicketStatus; count: number }>;
  byPriority: Array<{ _id: TicketPriority; count: number }>;
}
