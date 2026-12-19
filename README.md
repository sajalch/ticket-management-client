# IT Support Ticket Management System (SupportDesk) – Frontend

A responsive IT Support Ticket Management application built with React and TypeScript. It provides a centralized interface for employees and administrators to create, manage, assign, and track IT support tickets.

## Overview

The application helps IT support teams manage technical issues through a structured ticket workflow.

Users can log in securely, view tickets, track ticket status, and communicate through ticket comments. Administrators have additional permissions to manage users, assign tickets, and update ticket information.

The frontend communicates with a REST API built using Node.js and Express.js, with MongoDB as the database.

## Features

### Authentication
- Secure login using email and password.
- JWT-based authentication using HTTP-only cookies.
- Protected application routes.
- Logout functionality.

### Ticket Management
- View the list of support tickets.
- View detailed ticket information.
- Create new support tickets.
- Search and filter tickets.
- Track ticket status and priority.
- Add comments to tickets.

### Admin Features
- View and manage users.
- Create Member accounts.
- Activate or deactivate users.
- Create, edit, assign, and delete tickets.
- Manage ticket priority, category, and status.

### Member Features
- View support tickets.
- Update the status of tickets assigned to them.
- Add comments to tickets.
- Track ticket progress.

### User Interface
- Responsive dashboard.
- Ticket status and priority indicators.
- Searchable ticket assignment selection.
- Custom not-found page.
- Protected routes based on authentication and user role.

## Technology Stack

| Technology | Purpose |
|---|---|
| React | UI development |
| TypeScript | Type safety |
| Vite | Development server and build tool |
| React Router | Client-side routing |
| Axios | API communication |
| Lucide React | Icons |
| CSS | Styling |

## Project Structure

```text
ticket-management-client/
├── public/
├── src/
│   ├── components/
│   ├── context/
│   ├── pages/
│   ├── services/
│   ├── styles/
│   ├── App.tsx
│   └── main.tsx
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
├── vercel.json
└── vite.config.ts
```

## User Roles and Permissions

| Feature | Admin | Member |
|---|---|---|
| Login / Logout | Yes | Yes |
| View tickets | Yes | Yes |
| Create tickets | Yes | Yes |
| Edit ticket details | Yes | No |
| Assign tickets | Yes | No |
| Delete tickets | Yes | No |
| Update ticket status | Yes | Assigned tickets only |
| Add comments | Yes | Yes |
| Manage users | Yes | No |

## Backend Integration

The frontend connects to the Express.js backend through Axios.

Maintained in: https://github.com/sajalch/ticket-management-server
Deployed on Render.

Authentication uses JWT stored in an HTTP-only cookie. Axios requests include credentials to support cookie-based authentication.

## Deployment

The frontend can be deployed to Vercel.

Recommended settings:

- Framework Preset: Vite
- Build Command: `npm run build`
- Output Directory: `dist`

Configure the production environment variable:

```env
VITE_BASE_API_URL=https://backend-url/api
```

The `vercel.json` file provides SPA routing support so that refreshing nested application routes loads the React application.

## Future Improvements

- Password reset functionality.
- Ticket attachment uploads.
- Real-time ticket notifications.
- Ticket activity history.
- Pagination and advanced filtering.
- Automated frontend testing.

## Author

Developed as a full-stack portfolio project to demonstrate frontend development, API integration, authentication, role-based access control, and responsive UI development.


### To try out:
Guest Account
email: guest@supportdesk.com
password: Guest@12345

### Some Snapshots

<img width="1728" height="1117" alt="Screenshot 2026-12-19 at 8 24 05 PM" src="https://github.com/user-attachments/assets/6f61aad3-0dce-4b6c-b8a0-7a8ab436815c" />
<img width="1728" height="1117" alt="Screenshot 2026-12-19 at 8 24 14 PM" src="https://github.com/user-attachments/assets/6eec259e-c9ab-4448-b9da-056314956889" />
<img width="1728" height="1117" alt="Screenshot 2026-12-19 at 8 24 21 PM" src="https://github.com/user-attachments/assets/5de693db-907e-4225-9f68-21b59f878d62" />

I hope you liked it. If you have any suggestions, I would be happy to look at it, you can create a new issue: https://github.com/sajalch/ticket-management-client/issues

