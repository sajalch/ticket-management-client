import type { TicketPriority, TicketStatus } from "../types";

export function StatusBadge({ value }: { value: TicketStatus }) {
  return (
    <span
      className={`badge status-${value.toLowerCase().replace(/ /g, "-")}`}
    >
      {value}
    </span>
  );
}
export function PriorityBadge({ value }: { value: TicketPriority }) {
  return (
    <span className={`badge priority-${value.toLowerCase()}`}>{value}</span>
  );
}
