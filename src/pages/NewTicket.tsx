import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { TicketCategory, TicketPriority } from "../types";
import { createTicket } from "../services/tickets";
import { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function NewTicket() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Technical" as TicketCategory,
    priority: "Medium" as TicketPriority,
    assignedTo: "",
    createdBy: "Admin",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const change = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const ticket = await createTicket(form);
      navigate(`/tickets/${ticket._id}`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }
  return (
    <section className="form-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">WORK QUEUE / NEW</p>
          <h1>Create ticket</h1>
          <p className="muted">
            Capture the issue and route it to the right person.
          </p>
        </div>
        <Link className="button secondary" to="/tickets">
          Cancel
        </Link>
      </div>
      <form className="panel form-panel" onSubmit={submit}>
        {error && <div className="alert error">{error}</div>}
        <div className="form-section-title">Ticket information</div>
        <label className="field full">
          <span>
            Title <b>*</b>
          </span>
          <input
            name="title"
            maxLength={150}
            required
            value={form.title}
            onChange={change}
            placeholder="e.g. Unable to access company VPN"
          />
        </label>
        <label className="field full">
          <span>
            Description <b>*</b>
          </span>
          <textarea
            name="description"
            required
            rows={5}
            value={form.description}
            onChange={change}
            placeholder="Describe the issue, steps to reproduce, and expected result..."
          />
        </label>
        <div className="form-grid">
          <label className="field">
            <span>
              Category <b>*</b>
            </span>
            <select name="category" value={form.category} onChange={change}>
              {["Technical", "Network", "Hardware", "Software"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Priority</span>
            <select name="priority" value={form.priority} onChange={change}>
              {["Low", "Medium", "High", "Critical"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          {user?.role === "Admin" && (
            <label className="field">
              <span>Assigned to (member name or email)</span>
              <input
                name="assignedTo"
                value={form.assignedTo}
                onChange={change}
                placeholder="Unassigned"
              />
            </label>
          )}
          <label className="field">
            <span>Created by</span>
            <input value={user?.name || ""} disabled />
          </label>
        </div>
        <div className="form-actions">
          <Link className="button secondary" to="/tickets">
            Cancel
          </Link>
          <button className="button primary" disabled={saving}>
            {saving ? "Creating..." : "Create ticket"}
          </button>
        </div>
      </form>
    </section>
  );
}
