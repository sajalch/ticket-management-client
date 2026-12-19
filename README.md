# SupportDesk frontend — Auth & RBAC
Run `npm install`, copy `.env.example` to `.env`, then `npm run dev`.
Login screen only; public signup is intentionally disabled. Admins create Member accounts under User management. The browser uses HttpOnly cookie sessions (`withCredentials`). Members can see all tickets but only update tickets assigned to them; Admin-only navigation is hidden for Members. Server-side permissions remain authoritative.
