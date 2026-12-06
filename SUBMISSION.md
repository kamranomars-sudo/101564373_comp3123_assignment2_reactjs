# Submission checklist

Kamran Omar · 101564373

GitHub repository designated for submission. [Repository](https://github.com/kamranomars-sudo/101564373_comp3123_assignment2_reactjs)

- [x] Published as `101564373_comp3123_assignment2_reactjs` with the frontend and backend in their respective folders. The project-structure page allows a shared repository for the cloud option.
- [x] Deploy both Vercel projects, record the live URLs in the README, and capture working deployed screens in evidence/live.
- [ ] Include the source ZIP, README, backend/frontend environment examples, the Assignment 2 Postman collection, and the rate-limit collection.
- [ ] Capture Atlas screenshots of synthetic users and employees with the owner reference, a visibly hashed password (redact the hash itself), and a profile picture URL.
- [ ] Include signup and login, validation errors, employee list/add/details/edit/delete, search results, accepted and rejected picture uploads, protected route and logout redirect, rate-limit 429, health and local logging.
- [ ] Show two signed-in users, each with a record in the same department. Confirm list and search results contain only that user's record. Open the other user's details and edit URL in each session. Verify delete controls are unavailable and use Postman to confirm the direct foreign DELETE returns 403.
- [ ] Supply only synthetic marking credentials using the submission channel. Provision them on the deployed service first.
- [ ] Complete and submit the D2L AI Usage Declaration.

## Postman file inputs

Run against a disposable database with Cloudinary configured. Use a fresh database or update the synthetic account names for repeat full collection runs. The collection references the synthetic files in its working directory. Attach the included `sample.png` from `backend/postman/fixtures/` in the successful upload requests, and `rejected.txt` for the invalid type request. Select the included padded PNG in the oversized case. Run the rate-limit collection separately against a fresh limiter window because auth requests in both collections share the same IP limit.

## Evidence labels

The files under `evidence/local/` come from an isolated local environment. Browser picture tests replace Cloudinary with a fixture. The database check reports isolated MongoDB assertions. The deployed application screenshots are under evidence/live. Atlas console screenshots are pending. Assignment 1 evidence under `backend/evidence/` is historical.

