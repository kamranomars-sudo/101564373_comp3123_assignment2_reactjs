# COMP3123 Assignment 2 — Employee Directory

Kamran Omar · 101564373

GitHub repository designated for submission. [GitHub](https://github.com/kamranomars-sudo/101564373_comp3123_assignment2_reactjs)

The Employee Directory lets each account manage its own employee records, search by department or position, and upload profile pictures.

```mermaid
flowchart LR
  Browser["React + Vite"] -->|"Axios HTTPS / Bearer JWT"| API["Express + Zod"]
  API -->|"Mongoose"| DB[("MongoDB Atlas")]
  API -->|"Image upload"| Media["Cloudinary"]
  Browser -->|"Display profile image"| Media
```

- `frontend/src/pages/` contains authentication, the searchable directory, and employee details and forms.
- `frontend/src/api/` contains the shared Axios client, session interceptors, and API calls.
- `backend/src/` contains the existing Express routes, controllers, models, validation, authentication, and logging. `backend/index.js` exports the Vercel application.
- `backend/postman/` contains the API collections. `evidence/` contains Assignment 2 verification evidence.

## Run locally

Use Node.js 22.12+ and npm. Open the project from the public repository after publishing, or use this workspace.

```powershell
npm --prefix backend ci
npm --prefix frontend ci
```

Copy each `.env.example` to `.env` in the same directory if an environment file does not already exist. Configure MongoDB, JWT and Cloudinary in the backend file. Confirm that the MongoDB account has access to `comp3123_assignment2`.

```powershell
# Terminal 1
npm --prefix backend run dev
# Terminal 2
npm --prefix frontend run dev
```

Open `http://localhost:5173`. The default backend URL is `http://localhost:3000`. If the existing backend uses a different port, set `VITE_API_BASE_URL` to that URL and restart Vite.

| Setting | Purpose |
| --- | --- |
| Backend `PORT` | Local Express port, defaults to 3000. Vercel manages its listener. |
| Backend `MONGODB_URI` | Server-only connection string. Both entry points select `comp3123_assignment2`. |
| Backend `JWT_SECRET` | Private random signing secret of at least 32 characters. |
| Backend `JWT_EXPIRES_IN` | Token duration, defaults to `1h`. |
| Backend `CORS_ORIGIN` | Exact frontend origin with scheme and optional port. Omit the trailing slash. Local default is `http://localhost:5173`. |
| Backend `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary credentials for server-side image uploads and cleanup. |
| Frontend `VITE_API_BASE_URL` | Public API origin bundled by Vite. |

## API

| Method and path | Success | Request and response |
| --- | --- | --- |
| `GET /health` | 200 | Service status, MongoDB connection state and uptime in seconds. |
| `POST /api/v1/user/signup` | 201 | JSON with username, email and password. Returns the public user. |
| `POST /api/v1/user/login` | 200 | JSON with password and exactly one of username or email. Returns the JWT and public user. |
| `GET /api/v1/emp/employees` | 200 | Returns `{ employees }` scoped to the signed-in account. Legacy department and position query parameters also work. |
| `GET /api/v1/emp/employees/search` | 200 | Accepts department, position or both. Case-insensitive literal substring matching. Supplying both requires both to match. An empty result is `{ "employees": [] }`. |
| `POST /api/v1/emp/employees` | 201 | Creates and returns `{ employee }`. |
| `GET /api/v1/emp/employees/:eid` | 200 | Returns `{ employee }`. |
| `PUT /api/v1/emp/employees/:eid` | 200 | Updates and returns `{ employee }`. Omitting an image preserves the existing one. |
| `DELETE /api/v1/emp/employees?eid=...` | 204 | Deletes the record, with an empty response. |
| `POST /api/v1/emp/employees/:eid/upload` | 200 | Existing standalone multipart picture replacement route. |

Create and update accept JSON or multipart fields `first_name`, `last_name`, `email`, `position`, `department`, `salary`, and `date_of_joining` (YYYY-MM-DD). Salary must be positive and at most 1,000,000,000. Attach an optional JPEG, PNG or WebP up to 2 MiB as `profile_picture`. Multer checks the declared type and size, the controller checks the image signature, and Cloudinary processes the image using its generated asset name. MongoDB holds the resulting HTTPS URL and an internal asset ID for best-effort cleanup on replacement or deletion. Older URL-only records still display. Their original Cloudinary asset IDs were never recorded.

Errors use `{ "error": { "message": "..." } }` and validation may include field details. Typical statuses are 400 (validation or invalid type), 401 (invalid credentials or session), 403 (cross-owner access or denied origin), 404 (absent employee), 409 (conflict), 413 (size limit), 429 (rate limit), and 5xx (service errors).

## Authentication and security

Signup hashes passwords with bcrypt. Login issues a time-limited HS256 JWT. Axios attaches it as `Authorization: Bearer <jwt>` on protected requests and clears the matching session after a protected 401. React Router redirects after logout and gates every employee route, including direct links. The token in localStorage survives refresh and is accessible to scripts running on the frontend origin, so that origin must be kept free of untrusted scripts.

The backend verifies the JWT and uses its subject to set ownership and filter database operations. Helmet adds security headers. CORS accepts only the configured browser origin and allows the required methods and headers. Clients such as Postman can send requests without an Origin header. Authentication routes are limited to 20 requests per 15 minutes per IP and the API is limited to 200. These counters are in memory and scoped to each running server instance.

Local logs append to `backend/logs/application.log` when started with npm from this project. They include timestamp, event, route path, method and status as applicable. Log calls omit request bodies, query values, passwords, secrets and full tokens. Vercel also writes structured events to its runtime logs.

## Routes

Public routes are `/login` and `/signup`. Protected routes are `/employees`, `/employees/add`, `/employees/:id` and `/employees/:id/edit`. The directory handles API search, clearing results, and confirmed deletion. The edit and add screens share the employee form and picture preview. Unmatched URLs show a page-not-found screen.

## Verify locally

```powershell
npm --prefix backend test
npm --prefix frontend run build
```

The backend tests start an isolated MongoDB instance using mongodb-memory-server, which downloads a MongoDB binary on first use. Upload tests substitute Cloudinary responses. For Postman, import `backend/postman/assignment2.postman_collection.json`, set `baseUrl`, and supply the synthetic files listed in [SUBMISSION.md](SUBMISSION.md). Run the rate-limit collection separately after the auth rate window resets.

## Deploy to Vercel after approval

Create two Vercel projects from the same repository, using `backend` and `frontend` as their separate root directories. In the backend project, use Express detection and configure the MongoDB, JWT and Cloudinary variables plus the exact public frontend origin. In the frontend project, select Vite (build command `npm run build`, output directory `dist`) and set `VITE_API_BASE_URL` to the public backend origin. React Router deep links use the rewrite in `frontend/vercel.json`. Ensure the Atlas project allows the deployed backend to connect using your chosen network configuration. Confirm `/health`, provision two synthetic marking accounts, and repeat the browser flow against both live URLs. [Vercel Express guide](https://vercel.com/docs/frameworks/backend/express)

- [Live frontend](https://comp3123-101564373-ui.vercel.app)
- [Live backend health](https://comp3123-101564373-api.vercel.app/health)

The live browser smoke test verified protected routing, signup, login, employee creation, Atlas search, and a real Cloudinary upload. See [deployment screenshots](evidence/live/). The isolated upload tests use a Cloudinary fixture, and the in-memory rate limiter is per instance. See [submission instructions](SUBMISSION.md) and the [requirements checklist](ASSIGNMENT-CHECKLIST.md).

## Attribution

The professor permits AI assistance with attribution. OpenAI Codex assisted with the requirements audit, backend changes, React implementation, verification and documentation. Kamran Omar should review the implementation and complete the D2L AI Usage Declaration. [Official assignment](https://priteshs-organization.gitbook.io/comp-3123-assignment-ii-frontend-12/assignment)

