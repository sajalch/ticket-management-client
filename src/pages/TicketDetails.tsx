import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import type { Comment, Ticket, TicketStatus } from "../types";
import {
  addComment,
  deleteTicket,
  getComments,
  getTicket,
  updateTicket,
} from "../services/tickets";
import { getErrorMessage } from "../services/api";
import { PriorityBadge, StatusBadge } from "../components/StatusBadge";
import Loading from "../components/Loading";
import { useAuth } from "../context/AuthContext";

export default function TicketDetails() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [author, setAuthor] = useState("Admin");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([getTicket(id), getComments(id)])
      .then(([t, c]) => {
        setTicket(t);
        setComments(c);
      })
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, [id]);
  async function changeStatus(status: TicketStatus) {
    try {
      const updated = await updateTicket(id, { status });
      setTicket(updated);
    } catch (e) {
      setError(getErrorMessage(e));
    }
  }
  const canEdit =
    user?.role === "Admin" ||
    (!!ticket && [user?.name, user?.email].includes(ticket.assignedTo));
  async function remove() {
    if (!window.confirm("Delete this ticket and its comments?")) return;
    try {
      await deleteTicket(id);
      navigate("/tickets");
    } catch (e) {
      setError(getErrorMessage(e));
    }
  }
  async function submitComment(e: FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;
    try {
      const comment = await addComment(id, { author, message });
      setComments((prev) => [...prev, comment]);
      setMessage("");
    } catch (e) {
      setError(getErrorMessage(e));
    }
  }
  if (loading) return <Loading />;
  if (!ticket)
    return (
      <section>
        <div className="alert error">{error || "Ticket not found."}</div>
        <Link to="/tickets" className="text-link">
          Back to tickets
        </Link>
      </section>
    );
  return (
    <section>
      <div className="breadcrumb">
        <Link to="/tickets">All tickets</Link>
        <span>/</span>Ticket details
      </div>
      <div className="page-heading">
        <div>
          <p className="eyebrow">
            TICKET #{ticket._id.slice(-6).toUpperCase()}
          </p>
          <h1>{ticket.title}</h1>
          <p className="muted">
            Created {new Date(ticket.createdAt).toLocaleString()} by{" "}
            {ticket.createdBy}
          </p>
        </div>
        <div className="heading-actions">
          {user?.role === "Admin" && (
            <button className="button danger-outline" onClick={remove}>
              Delete
            </button>
          )}
          <Link className="button secondary" to="/tickets">
            Back
          </Link>
        </div>
      </div>
      {error && <div className="alert error">{error}</div>}
      <div className="details-grid">
        <div className="panel detail-panel">
          <div className="panel-heading">
            <div>
              <h2>Issue details</h2>
              <p className="muted">Description and ticket metadata</p>
            </div>
          </div>
          <p className="description-text">{ticket.description}</p>
          <div className="detail-meta">
            <div>
              <span>Category</span>
              <strong>{ticket.category}</strong>
            </div>
            <div>
              <span>Priority</span>
              <PriorityBadge value={ticket.priority} />
            </div>
            <div>
              <span>Assigned to</span>
              <strong>{ticket.assignedTo || "Unassigned"}</strong>
            </div>
            <div>
              <span>Last updated</span>
              <strong>{new Date(ticket.updatedAt).toLocaleString()}</strong>
            </div>
          </div>
        </div>
        <div className="panel status-panel">
          <h2>Ticket status</h2>
          <StatusBadge value={ticket.status} />
          {canEdit && (
            <label className="field">
              <span>Update status</span>
              <select
                value={ticket.status}
                onChange={(e) => changeStatus(e.target.value as TicketStatus)}
              >
                {["Open", "In Progress", "Resolved", "Closed"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
          )}
          <p className="muted tiny">
            {canEdit
              ? "Changes are saved immediately."
              : "Only Admin or the assigned Member can update this ticket."}
          </p>
        </div>
      </div>
      <div className="panel comments-panel">
        <div className="panel-heading">
          <div>
            <h2>Conversation</h2>
            <p className="muted">{comments.length} comments</p>
          </div>
        </div>
        {comments.length === 0 ? (
          <p className="empty compact">
            No comments yet. Start the conversation below.
          </p>
        ) : (
          <div className="comment-list">
            {comments.map((c) => (
              <article className="comment" key={c._id}>
                <div className="comment-avatar">
                  {c.author.slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <div className="comment-heading">
                    <strong>{c.author}</strong>
                    <time>{new Date(c.createdAt).toLocaleString()}</time>
                  </div>
                  <p>{c.message}</p>
                </div>
              </article>
            ))}
          </div>
        )}
        <form className="comment-form" onSubmit={submitComment}>
          <input
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            required
            aria-label="Your name"
            placeholder="Your name"
          />
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            maxLength={2000}
            rows={3}
            placeholder="Write a comment..."
          />
          <div className="form-actions">
            <button className="button primary" disabled={!message.trim()}>
              Add comment
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
