# Campus Helpdesk

A campus support ticket management application built using **React, FastAPI, and Frappe Helpdesk**. Students and staff can report technical issues, while support teams can track tickets, update statuses, and record resolution details.

## 1. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, CSS |
| Backend | Python, FastAPI |
| Helpdesk | Frappe Helpdesk |
| Database | MariaDB (managed by Frappe) |
| API Communication | REST API |
| Backend HTTP Client | Requests |

## 2. Architecture

```text
React Frontend
      |
      | HTTP Requests
      v
Python FastAPI Backend
      |
      | Frappe REST API
      v
Frappe Helpdesk
      |
      v
MariaDB
```

The React frontend communicates only with the Python backend. Frappe Helpdesk is the system of record for tickets and their history.

## 3. Features

- Create support tickets with title, description, category, and requester email.
- Validate required fields and email addresses.
- Browse tickets, newest first.
- Filter tickets by status and category.
- View ticket details and status history.
- Update ticket status through valid transitions.
- Require a resolution note before resolving a ticket.
- Store resolution details in Frappe.
- Track status changes with timestamps and user information.
- Load sample tickets using a Python script.

## 4. Project Structure

```text
Campus-Helpdesk/
├── backend/
│   ├── main.py
│   ├── inspect_frappe.py
│   ├── load_sample_data.py
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── .gitignore
│
├── frappe-helpdesk/
│   ├── docker-compose.yml
│   ├── frappe-my.cnf
│   ├── init.sh
│   └── .env.example
│
├── .gitignore
├── README.md
└── AI_USAGE.md
```

## 5. Prerequisites

Install the following:

- Python 3.10 or later
- Node.js and npm
- Docker Desktop with Docker Compose
- Git

## 6. Setup Instructions

### Step 1: Clone the repository

```bash
git clone https://github.com/sharan-poojari/Campus-Helpdesk.git
cd Campus-Helpdesk
```

### Step 2: Configure Frappe Helpdesk

Navigate to the Frappe directory:

```bash
cd frappe-helpdesk
```

Create a local `.env` file using `.env.example` as a reference.

```env
MYSQL_ROOT_PASSWORD=your_database_password
FRAPPE_ADMIN_PASSWORD=your_admin_password
```

Start Frappe:

```bash
docker compose up -d
```

The initial setup may take some time because it installs Frappe and Helpdesk.

Open:

`http://127.0.0.1:8000`

Log in using the Administrator account and the admin password configured above.

**Important:** The provided Docker Compose configuration initializes a new Frappe site. Existing database volumes retain their original credentials. Do not delete existing volumes when working with an existing setup.

### Step 3: Configure Frappe API credentials

Generate API Key and API Secret for the Frappe Administrator account.

Create `backend/.env` using `backend/.env.example`:

```env
FRAPPE_BASE_URL=http://127.0.0.1:8000
FRAPPE_API_KEY=your_frappe_api_key
FRAPPE_API_SECRET=your_frappe_api_secret
```

Keep these credentials private.

### Step 4: Configure ticket status

Ensure the Frappe Helpdesk ticket status configuration includes:

- Open
- In Progress
- Resolved

The `In Progress` status must be configured in Frappe before using the application.

The application uses the existing `HD Ticket` DocType and its `Resolution Details` field.

### Step 5: Set up Python backend

Open another terminal at the project root:

```powershell
cd backend

python -m venv .venv

.\.venv\Scripts\Activate.ps1

pip install -r requirements.txt
```

Start FastAPI:

```powershell
uvicorn main:app --reload --port 8001
```

API documentation:

`http://127.0.0.1:8001/docs`

Health check:

`http://127.0.0.1:8001/health`

### Step 6: Load sample tickets

Keep the backend running. Open another terminal:

```powershell
cd backend

.\.venv\Scripts\Activate.ps1

python load_sample_data.py
```

The script creates sample tickets through the FastAPI backend and skips existing sample tickets with matching titles.

### Step 7: Set up React frontend

Open another terminal:

```powershell
cd frontend

npm install

npm run dev
```

Open:

`http://localhost:5173`

## 7. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Backend health check |
| POST | `/api/tickets` | Create a ticket |
| GET | `/api/tickets` | List tickets |
| GET | `/api/tickets/{ticket_id}` | Get ticket details |
| GET | `/api/tickets/{ticket_id}/history` | Get ticket history |
| PATCH | `/api/tickets/{ticket_id}/status` | Update ticket status |

### Ticket creation fields

- `title`
- `description`
- `category`
- `requester_email`

Supported categories:

- Question
- Bug
- Incident

### Ticket status transitions

```text
Open
  |
  v
In Progress
  |
  v
Resolved
```

Invalid transitions are rejected by the Python backend.

A non-empty resolution note is mandatory before a ticket can be marked Resolved.

## 8. Status and History Consistency

Ticket status updates are sent to Frappe through a single document update.

When resolving a ticket, the backend updates both the status and resolution details in the same Frappe document update request.

Frappe Version tracking records document changes, including status changes, timestamps, and the user responsible.

The backend retrieves these records to display ticket history.

If the Frappe update request fails, the backend returns an error and does not create a separate history record. A failed update request therefore does not produce a successful status transition in the application.

## 9. Testing Checklist

- [x] Create a ticket successfully.
- [x] Validate required ticket fields.
- [x] Validate requester email.
- [x] Display tickets newest first.
- [x] Filter tickets by status.
- [x] Filter tickets by category.
- [x] View ticket details.
- [x] Update Open to In Progress.
- [x] Reject invalid status transitions.
- [x] Reject resolution without a note.
- [x] Resolve a ticket with a resolution note.
- [x] Verify resolution details in Frappe.
- [x] Verify ticket status history.
- [x] Test failed status update behavior.
- [x] Load sample tickets.
- [x] Verify frontend production build.
- [x] Verify frontend lint checks.
- [x] Verify backend Python syntax.

## 10. Verified Environment Versions

| Component | Version |
|---|---|
| Frappe Framework | 15.132.1 |
| Frappe Helpdesk | 1.32.0 |
| Telephony | 0.0.1 |
| MariaDB | 10.8 |
| Redis | alpine image |

### Git Commit IDs

**Frappe:**

`bbf0eab21ae92782fca79434a4aea45627759115`

**Helpdesk:**

`0503116a499ed38fcf290c3f270753f1fdd0c6ad`

## 11. Security Notes

- API credentials are stored in environment variables.
- `.env` files are excluded from Git.
- `.venv`, `node_modules`, and generated build files are excluded from Git.
- Do not commit real API keys, passwords, or private credentials.

## 12. Scope Limitations

The following are outside the assignment scope:

- User authentication and login system.
- Email notifications.
- SLA configuration.
- Public deployment.
- Separate PostgreSQL database.

## 13. Repository

GitHub: https://github.com/sharan-poojari/Campus-Helpdesk
