import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Activity,
  ClipboardList,
  LayoutDashboard,
  Plus,
  TicketCheck,
  Users,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
export default function Layout() {
  const { user, signOut } = useAuth(),
    nav = useNavigate();
  async function out() {
    await signOut();
    nav("/login", { replace: true });
  }
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">
            <TicketCheck size={21} />
          </span>
          <span>SupportDesk</span>
        </div>
        <div className="side-label">WORKSPACE</div>
        <nav className="nav-links">
          <NavLink to="/" end>
            <LayoutDashboard size={18} />
            Dashboard
          </NavLink>
          <NavLink to="/tickets">
            <ClipboardList size={18} />
            All tickets
          </NavLink>
          <NavLink to="/tickets/new">
            <Plus size={18} />
            Create ticket
          </NavLink>
          {user?.role === "Admin" && (
            <NavLink to="/users">
              <Users size={18} />
              User management
            </NavLink>
          )}
        </nav>
        <div className="sidebar-bottom">
          <div className="status-dot" />
          <span>System operational</span>
          <Activity size={15} />
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div>
            <span className="topbar-kicker">CUSTOMER OPERATIONS</span>
            <strong>Support workspace</strong>
          </div>
          <div className="topbar-user">
            <div className="user-identity">
              <strong>{user?.name}</strong>
              <span>{user?.role}</span>
            </div>
            <div className="avatar">{user?.name.slice(0, 2).toUpperCase()}</div>
            <button className="logout-button" onClick={out}>
              Logout
            </button>
          </div>
        </header>
        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
