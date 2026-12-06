# Assignment 2 verification evidence

Kamran Omar · 101564373

The local run exercised the Vite production build in Chrome against the actual Express application and an isolated MongoDB server. A fixture replaced Cloudinary at the API boundary. Test identities and employee records are synthetic.

- `local/00`–`04` show protected-route redirection, signup, signup validation, login and invalid credentials.
- `local/05`–`09` show rejected upload, image preview, list, detail and edit.
- `local/10`–`12` show owner-scoped search for both users and denied direct view/edit URLs. The API tests also check denied cross-account DELETE.
- `local/13`–`18` show confirmed delete, logout and Back, invalid session, rate-limit feedback and the backend health response.
- `local/database-check.txt` records the database name, collections, reference and password hashing assertions with redacted test data.
- `local/local-logging.jsonl` contains selected local request and rate-limit events.
- `local/postman-*.txt` report the Newman runs.

The live/ directory shows Vercel health, employee search, and a Cloudinary profile image. The production URLs are in the root README. Atlas console screenshots are pending.

