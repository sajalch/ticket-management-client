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
import api, { getErrorMessage } from "../services/api";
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
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [members, setMembers] = useState<Array<{ name: string; email: string }>>([]);
  const [memberSearch, setMemberSearch] = useState("");
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    category: "",
    priority: "",
    assignedTo: "",
  });
  useEffect(() => {
    Promise.all([getTicket(id), getComments(id)])
      .then(([t, c]) => {
        setTicket(t);
        setComments(c);
      })
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, [id]);
  async function startEditing() {
    if (!ticket || user?.role !== "Admin") return;
    setError("");
    try {
      const response = await api.get("/users/");
      const payload = response.data?.data ?? response.data;
      const rows = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.users)
          ? payload.users
          : [];
      const activeMembers = rows
        .filter((item: any) => item.role === "Member" && item.isActive !== false)
        .map((item: any) => ({ name: item.name, email: item.email }))
        .filter((item: { name: string; email: string }) => item.name && item.email);
      setMembers(activeMembers);
    } catch (e) {
      setError(`Could not load members: ${getErrorMessage(e)}`);
      return;
    }
    setEditForm({
      title: ticket.title,
      description: ticket.description,
      category: ticket.category,
      priority: ticket.priority,
      assignedTo: ticket.assignedTo || "",
    });
    setMemberSearch("");
    setIsEditing(true);
  }

  async function saveTicket(e: FormEvent) {
    e.preventDefault();
    if (user?.role !== "Admin") return;
    if (!editForm.title.trim() || !editForm.description.trim()) {
      setError("Title and description are required.");
      return;
    }
    const assignment = editForm.assignedTo.trim();
    if (
      assignment &&
      assignment !== "Unassigned" &&
      !members.some((member) => member.email === assignment)
    ) {
      setError("Select an existing active Member from the assignee list.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const updated = await updateTicket(id, {
        title: editForm.title.trim(),
        description: editForm.description.trim(),
        category: editForm.category as Ticket["category"],
        priority: editForm.priority as Ticket["priority"],
        assignedTo: assignment || "Unassigned",
      });
      setTicket(updated);
      setIsEditing(false);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  }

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
            <>
              {!isEditing && (
                <button className="button primary" onClick={startEditing}>
                  Edit ticket
                </button>
              )}
              <button className="button danger-outline" onClick={remove}>
                Delete
              </button>
            </>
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
          {isEditing && user?.role === "Admin" ? (
            <form className="ticket-edit-form" onSubmit={saveTicket}>
              <label className="field">
                <span>Title</span>
                <input
                  value={editForm.title}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  maxLength={150}
                  required
                />
              </label>
              <label className="field">
                <span>Description</span>
                <textarea
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  rows={5}
                  required
                />
              </label>
              <div className="form-grid">
                <label className="field">
                  <span>Category</span>
                  <select
                    value={editForm.category}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        category: e.target.value,
                      }))
                    }
                  >
                    {["Technical", "Network", "Hardware", "Software"].map(
                      (value) => (
                        <option key={value} value={value}>
                          {value}
                        </option>
                      )
                    )}
                  </select>
                </label>
                <label className="field">
                  <span>Priority</span>
                  <select
                    value={editForm.priority}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        priority: e.target.value,
                      }))
                    }
                  >
                    {["Low", "Medium", "High", "Critical"].map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="field">
                <span>Search Members</span>
                <input
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  placeholder="Search by member name or email..."
                />
              </label>
              <label className="field">
                <span>Assigned to</span>
                <select
                  value={editForm.assignedTo}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      assignedTo: e.target.value,
                    }))
                  }
                >
                  <option value="Unassigned">Unassigned</option>
                  {members
                    .filter((member) =>
                      `${member.name} ${member.email}`
                        .toLowerCase()
                        .includes(memberSearch.toLowerCase())
                    )
                    .map((member) => (
                      <option key={member.email} value={member.email}>
                        {member.name} ({member.email})
                      </option>
                    ))}
                </select>
                <small className="muted">
                  Only active Member accounts are available for assignment.
                </small>
              </label>
              <div className="form-actions">
                <button
                  className="button primary"
                  type="submit"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
                <button
                  className="button secondary"
                  type="button"
                  disabled={saving}
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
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
            </>
          )}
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
