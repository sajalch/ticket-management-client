import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  CircleAlert,
  Clock3,
  CheckCircle2,
  Ticket,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { Ticket as TicketType, TicketStats } from "../types";
import { getStats, getTickets } from "../services/tickets";
import { getErrorMessage } from "../services/api";
import { PriorityBadge, StatusBadge } from "../components/StatusBadge";
import Loading from "../components/Loading";

export default function Dashboard() {
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [stats, setStats] = useState<TicketStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([getTickets({ page: 1, limit: 5 }), getStats()])
      .then(([list, summary]) => {
        setTickets(list);
        setStats(summary);
      })
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, []);
  const count = (status: string) =>
    stats?.byStatus.find((x) => x._id === status)?.count ?? 0;
  if (loading) return <Loading />;
  return (
    <section>
      <div className="page-heading">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h1>Dashboard</h1>
          <p className="muted">A quick view of your support team's workload.</p>
        </div>
        <Link className="button primary" to="/tickets/new">
          ＋ New ticket
        </Link>
      </div>
      {error && (
        <div className="alert error">
          {error} — Check that the backend is running and the API URL is
          correct.
        </div>
      )}
      <div className="stats-grid">
        <Stat
          icon={<Ticket />}
          label="Total tickets"
          value={stats?.byStatus.reduce((a, b) => a + b.count, 0) ?? 0}
          tone="blue"
        />
        <Stat
          icon={<CircleAlert />}
          label="Open"
          value={count("Open")}
          tone="orange"
        />
        <Stat
          icon={<Clock3 />}
          label="In progress"
          value={count("In Progress")}
          tone="purple"
        />
        <Stat
          icon={<CheckCircle2 />}
          label="Resolved"
          value={count("Resolved")}
          tone="green"
        />
      </div>
      <div className="panel">
        <div className="panel-heading">
          <div>
            <h2>Recent tickets</h2>
            <p className="muted">Latest activity across your workspace</p>
          </div>
          <Link className="text-link" to="/tickets">
            View all <ArrowUpRight size={15} />
          </Link>
        </div>
        {tickets.length === 0 ? (
          <div className="empty">
            No tickets yet. Create your first ticket to get started.
          </div>
        ) : (
          <TicketTable tickets={tickets} />
        )}
      </div>
      {stats && (
        <div className="panel priority-panel">
          <div className="panel-heading">
            <div>
              <h2>Tickets by priority</h2>
              <p className="muted">Current distribution</p>
            </div>
          </div>
          <div className="priority-list">
            {(["Critical", "High", "Medium", "Low"] as const).map((p) => {
              const n = stats.byPriority.find((x) => x._id === p)?.count ?? 0;
              const total =
                stats.byPriority.reduce((a, b) => a + b.count, 0) || 1;
              return (
                <div className="priority-row" key={p}>
                  <span>{p}</span>
                  <div className="bar-track">
                    <div
                      className={`bar bar-${p.toLowerCase()}`}
                      style={{ width: `${(n / total) * 100}%` }}
                    />
                  </div>
                  <strong>{n}</strong>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
function Stat({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  tone: string;
}) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}>{icon}</div>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
      </div>
    </div>
  );
}
function TicketTable({ tickets }: { tickets: TicketType[] }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Ticket</th>
            <th>Category</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Assigned to</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((t) => (
            <tr key={t._id}>
              <td>
                <Link className="ticket-title" to={`/tickets/${t._id}`}>
                  {t.title}
                </Link>
                <small>#{t._id.slice(-6).toUpperCase()}</small>
              </td>
              <td>{t.category}</td>
              <td>
                <PriorityBadge value={t.priority} />
              </td>
              <td>
                <StatusBadge value={t.status} />
              </td>
              <td>{t.assignedTo || "Unassigned"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
