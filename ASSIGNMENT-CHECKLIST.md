# Assignment 2 requirements audit

Kamran Omar · 101564373

| Rubric area | Initial status | Implementation plan |
| --- | --- | --- |
| Backend security and API status codes (15) | JWT, bcrypt, ownership, Zod, Helmet, rate limits, health and local logs present. CORS missing. Vercel selects Assignment 1 DB. | Add exact-origin CORS, retain Bearer authentication and existing success codes, use Assignment 2 DB in both entry points. |
| Search and uploads (10) | Owner-scoped escaped search exists on the list route. Cloudinary and MongoDB URL storage work via a separate upload endpoint. | Add dedicated search before ID matching, accept multipart on create/update, preserve current endpoints, normalize upload errors and clean up tracked images. |
| React architecture (10) | Missing. | Add Vite, React Router, Axios module and interceptors, protected routes and catch-all. |
| Authentication and session (12) | Backend present. UI missing. | Add controlled signup and username/email login, refresh persistence, error states and logout. |
| Employee CRUD (15) | Backend present. UI missing. | Add list, details, create, edit and confirmed delete with pending, empty and failure states. |
| Search and image UI (10) | Missing. | Add API-driven department/position results, clear filters, previews, validation and placeholders. |
| Two-user access control (6) | API tests cover CRUD ownership. UI evidence missing. | Repeat across accounts through UI and verify search isolation. |
| UI and responsiveness (8) | Missing. | Add keyboard-accessible, responsive pages and feedback. |
| Cloud deployment (8) | Assignment 1 backend entry point present. | Prepare separate Vercel projects from the two folders. Live URLs and evidence require approval. |
| Testing and evidence (3) | Assignment 1 suite, collection and evidence present. | Run backend tests and Vite build, add Assignment 2 Postman cases and capture evidence. |
| GitHub, README and submission (3) | Assignment 1 README and backend environment example present. No Git metadata in workspace. | Add full-stack README, env examples, ignores, evidence checklist and clean ZIP. Public GitHub changes require approval. |

Work order is backend compatibility and tests, React flows, browser verification, Vercel configuration and submission packaging. The professor allows AI assistance with attribution and requires the D2L AI Usage Declaration from the student.

## Final status

- [x] Backend carry-over and exact API paths/statuses. Verified via the test suite and Postman collection, including CORS, assignment database name, ownership, auth/validation, rate limiting, health and logging.
- [x] Search and picture behavior. API tests include both owners, empty and invalid search, multipart create/update, rejected type/size, legacy upload and cleanup with a Cloudinary fixture.
- [x] React setup and routes, controlled authentication, JWT persistence, employee CRUD, search, previews, validation, and responsive UI.
- [x] Two-user browser exercise and API assertions for foreign deletes. See evidence/local.
- [x] Vercel configuration, public/private environment examples, README and updated Postman collection.
- [x] Local build, backend tests, Postman collection runs and browser screenshots.
- [ ] GitHub publication and commit history. The workspace was supplied without Git metadata.
- [ ] Live Vercel deployment and smoke tests using Atlas and Cloudinary, plus service URLs and deployed screenshots. Deployment requires approval.
- [ ] Atlas screenshots, synthetic live marking credentials and the D2L AI Usage Declaration. See SUBMISSION.md.
