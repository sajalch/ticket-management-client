import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Plus } from "lucide-react";
import type { Ticket } from "../types";
import { getTickets } from "../services/tickets";
import { getErrorMessage } from "../services/api";
import { PriorityBadge, StatusBadge } from "../components/StatusBadge";
import Loading from "../components/Loading";

const TIMEOUT = 500;

export default function Tickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [search, setSearch] = useState("");
   const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  useEffect(() => {
    setLoading(true);
    const params: Record<string, string | number> = { page: 1, limit: 100 };
    if (debouncedSearch) params.search = debouncedSearch;
    if (status) params.status = status;
    if (priority) params.priority = priority;
    getTickets(params)
      .then(setTickets)
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, [debouncedSearch, status, priority]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, TIMEOUT);
    return () => clearTimeout(timer);
  }, [search]);
  
  if (loading) return <Loading />;
  return (
    <section>
      <div className="page-heading">
        <div>
          <p className="eyebrow">WORK QUEUE</p>
          <h1>All tickets</h1>
          <p className="muted">Track, filter and manage support requests.</p>
        </div>
        <Link className="button primary" to="/tickets/new">
          <Plus size={17} /> Create ticket
        </Link>
      </div>
      {error && <div className="alert error">{error}</div>}
      <div className="filter-bar">
        <label className="search-box">
          <Search size={17} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tickets..."
          />
        </label>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {["Open", "In Progress", "Resolved", "Closed"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="">All priorities</option>
          {["Low", "Medium", "High", "Critical"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>
      <div className="panel">
        <div className="panel-heading">
          <div>
            <h2>
              Tickets <span className="count-pill">{tickets.length}</span>
            </h2>
            <p className="muted">Showing matching support requests</p>
          </div>
        </div>
        {tickets.length === 0 ? (
          <div className="empty">No matching tickets found.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Ticket</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Assigned to</th>
                  <th>Created</th>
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
                    <td>{new Date(t.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
