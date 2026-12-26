# RWTS Inventory SaaS

**RWTS Inventory** is a multi-tenant inventory and organizational management SaaS developed by **Real World Tech Solution (RWTS)**.

The platform helps organizations digitize inventory records, stock movements, departments, members, and workspace operations through a centralized web application. It aims to replace manual registers and disconnected spreadsheets with a structured, accessible, and easy-to-use system.

## 1. Key Features

- **Multi-tenant workspaces:** Organizations manage their data independently.
- **Workspace management:** Create and switch between workspaces.
- **Inventory management:** Create, view, update, and delete inventory records.
- **Consumable and non-consumable inventory:** Support both stock-based items and individually tracked assets.
- **Stock movements:** Record and review inventory movements.
- **Department management:** Organize inventory and members by department.
- **Members and roles:** Manage workspace membership and role-based access.
- **Authentication:** Password login, email OTP login, registration, and password reset.
- **Email verification:** Verify accounts through email OTP.
- **Responsive interface:** Designed for desktop, laptop, and mobile use.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, JavaScript, Vite |
| Styling | Tailwind CSS 4 |
| Icons | Lucide React |
| Routing | React Router |
| Backend | Python, FastAPI |
| ORM | SQLAlchemy |
| Database | PostgreSQL |
| Migrations | Alembic |
| Authentication | JWT, Argon2 password hashing |
| Email | Brevo API |
| Frontend hosting | Vercel |
| Backend hosting | Render |

## 3. System Architecture

The application follows a frontend-backend architecture.

```text
                 Users
                   |
                   v
          React Frontend (Vite)
                   |
              REST API
                   |
                   v
           FastAPI Backend
                   |
          SQLAlchemy ORM
                   |
                   v
             PostgreSQL
```

The frontend communicates with the backend through HTTP API requests. The backend handles authentication, authorization, business logic, and database operations.

## 4. Project Structure

```text
invanto/
|
|-- client/
|   |-- public/
|   |-- src/
|   |   |-- assets/
|   |   |-- components/
|   |   |   |-- dashboard/
|   |   |   |-- departments/
|   |   |   |-- inventory/
|   |   |   |-- layout/
|   |   |   |-- members/
|   |   |   |-- ui/
|   |   |
|   |   |-- context/
|   |   |-- data/
|   |   |-- hooks/
|   |   |-- pages/
|   |   |   |-- auth/
|   |   |-- services/
|   |   |-- utils/
|   |   |
|   |   |-- App.jsx
|   |   |-- main.jsx
|   |
|   |-- index.html
|   |-- package.json
|   |-- vite.config.js
|   |-- vercel.json
|
|-- server/
|   |-- alembic/
|   |   |-- versions/
|   |
|   |-- app/
|   |   |-- api/
|   |   |-- core/
|   |   |-- db/
|   |   |-- models/
|   |   |-- schemas/
|   |   |-- services/
|   |   |-- main.py
|   |
|   |-- requirements.txt
|   |-- alembic.ini
|
|-- .gitignore
|-- README.md
```

### Frontend directories

- `components/`: Reusable UI components, tables, forms, navigation, and dashboard elements.
- `context/`: Shared application state, including workspace context.
- `data/`: Static or demonstration data.
- `hooks/`: Reusable React hooks for application features.
- `pages/`: Main application pages and authentication screens.
- `services/`: API communication with the backend.
- `utils/`: Helper functions for filtering, sorting, SKU generation, and validation.

### Backend directories

- `api/`: FastAPI route handlers and endpoints.
- `core/`: Configuration, authentication dependencies, and security utilities.
- `db/`: Database connection and session management.
- `models/`: SQLAlchemy database models.
- `schemas/`: Pydantic request and response schemas.
- `services/`: Business logic, authentication, and email services.
- `alembic/versions/`: Database migration history.

## 5. Multi-Tenant Architecture

RWTS Inventory uses workspace-based data separation.

- A registered user can access multiple workspaces.
- The workspace creator becomes its first owner.
- A workspace can have multiple owners.
- Workspace members have assigned roles.
- Inventory, departments, and related operations are scoped to the active workspace.
- Access permissions are enforced by the backend.

### Workspace roles

| Role | General responsibility |
|---|---|
| Owner | Full workspace management |
| Admin | Administrative operations |
| Manager | Operational management |
| Member | Permitted day-to-day operations |

## 6. Authentication

The authentication system supports:

1. Email registration with OTP verification.
2. Password-based login.
3. Email OTP login.
4. Forgot-password and password-reset flow.
5. JWT-based authenticated API access.

Google Sign-In is a planned extension and is not currently implemented.

## 7. Inventory Management

The system supports:

- Consumable inventory with quantity tracking.
- Non-consumable inventory with individual asset tracking.
- SKU generation.
- Department association.
- Inventory search and filtering.
- Stock movement records.
- Inventory status management.

## 8. Database and Migrations

PostgreSQL is the primary database.

SQLAlchemy manages database operations, while Alembic maintains schema migrations.

To apply migrations:

```powershell
cd server
.\venv\Scripts\python.exe -m alembic upgrade head
```

## 9. Local Development Setup

### Prerequisites

- Python 3.13+
- Node.js and npm
- PostgreSQL
- Git

### Backend setup

```powershell
cd server

python -m venv venv

.\venv\Scripts\Activate.ps1

pip install -r requirements.txt
```

Create `server/.env` with the required configuration:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=rwts_inventory
DB_USER=rwts_app
DB_PASSWORD=your_database_password

JWT_SECRET_KEY=your_secure_secret
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=15

BREVO_API_KEY=your_brevo_api_key
BREVO_SENDER_EMAIL=your_sender_email
BREVO_SENDER_NAME=RWTS Inventory

FRONTEND_URL=http://localhost:5173,http://127.0.0.1:5173
```

Apply migrations and start the backend:

```powershell
python -m alembic upgrade head

python -m uvicorn app.main:app --reload
```

Backend URL: `http://127.0.0.1:8000`

API documentation: `http://127.0.0.1:8000/docs`

### Frontend setup

```powershell
cd client

npm install
```

Create `client/.env`:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```powershell
npm run dev
```

Frontend URL: `http://localhost:5173`

## 10. Important API Routes

| Route | Purpose |
|---|---|
| `/health` | Application health |
| `/health/database` | Database connectivity |
| `/auth/otp/request` | Request email OTP |
| `/auth/otp/verify` | Verify email OTP |
| `/auth/register` | Register an account |
| `/auth/login` | Password login |
| `/auth/otp/login` | OTP login |
| `/auth/password-reset/complete` | Complete password reset |

Additional API routes cover users, workspaces, inventory, departments, and members.

## 11. Deployment Architecture

The planned hosting arrangement is:

| Component | Hosting |
|---|---|
| Frontend | Vercel |
| Backend API | Render |
| Hosted database | Managed PostgreSQL |
| Source code | Private GitHub repository |

Deployment configuration must use hosted database credentials and secure environment variables.

Never commit `.env` files, API keys, database passwords, or JWT secrets to GitHub.

## 12. Current Development Status

The project has an operational frontend and FastAPI backend foundation.

Implemented areas include:

- Authentication and email OTP workflows.
- Workspace creation and switching.
- Inventory management.
- Stock movements.
- Department management.
- Members and roles foundation.
- PostgreSQL integration and Alembic migrations.
- Frontend production build configuration.
- Backend health-check endpoints.

Further work includes deployment, Google Sign-In, security hardening, additional testing, and future feature expansion.

## 13. Future Scope

Potential extensions include:

- Advanced inventory analytics and reporting.
- Exportable reports.
- Audit logs and activity tracking.
- Improved notifications.
- Advanced permission management.
- Attendance and billing modules.
- Additional organizational workflows.
- Optional IoT integrations.

---

**Project:** RWTS Inventory SaaS  
**Organization:** Real World Tech Solution (RWTS)  
**Repository:** Private GitHub repository  
**Status:** Active Development