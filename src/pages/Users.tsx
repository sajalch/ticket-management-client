import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { UserPlus, Users } from "lucide-react";
import type { User } from "../types";
import { createMember, getUsers, updateUser } from "../services/auth";
import { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import Loading from "../components/Loading";
export default function UsersPage() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState<User[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [name, setName] = useState(""),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [busy, setBusy] = useState(false);
  async function refresh() {
    try {
      setUsers(await getUsers());
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    refresh();
  }, []);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await createMember({ name, email, password });
      setName("");
      setEmail("");
      setPassword("");
      setNotice("Member account created.");
      await refresh();
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  async function toggle(u: User) {
    try {
      const updated = await updateUser(u._id, { isActive: !u.isActive });
      setUsers((old) => old.map((x) => (x._id === u._id ? updated : x)));
    } catch (e) {
      setError(getErrorMessage(e));
    }
  }
  if (loading) return <Loading />;
  return (
    <section>
      <div className="page-heading">
        <div>
          <p className="eyebrow">ADMINISTRATION</p>
          <h1>User management</h1>
          <p className="muted">Create and manage Member accounts.</p>
        </div>
        <span className="admin-pill">Admin only</span>
      </div>
      {error && <div className="alert error">{error}</div>}
      {notice && <div className="alert success">{notice}</div>}
      <div className="users-grid">
        <form className="panel member-form" onSubmit={submit}>
          <h2>
            <UserPlus size={17} /> Create Member
          </h2>
          <p className="muted">New accounts always receive the Member role.</p>
          <label className="field">
            <span>Name</span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label className="field">
            <span>Temporary password (10+ characters)</span>
            <input
              type="password"
              minLength={10}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <button className="button primary" disabled={busy}>
            {busy ? "Creating..." : "Create Member"}
          </button>
        </form>
        <div className="panel">
          <h2>
            <Users size={17} /> Workspace users
          </h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <strong>{u.name}</strong>
                      <small>{u.email}</small>
                    </td>
                    <td>{u.role}</td>
                    <td>{u.isActive ? "Active" : "Inactive"}</td>
                    <td>
                      {u._id === me?._id ? (
                        "You"
                      ) : (
                        <button
                          className="table-action"
                          onClick={() => toggle(u)}
                        >
                          {u.isActive ? "Deactivate" : "Activate"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
