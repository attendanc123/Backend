# Attendance Management Backend

Node.js + Express backend using MongoDB (Mongoose).

Features implemented:
- JWT authentication
- Role-based authorization (Admin, Teacher, Student)
- Password hashing with bcrypt
- Mongoose models: `Admin` (auto-increment `id`), `Teacher`, `Student`, `Attendance`, `Record`
- When Admin creates an `Attendance` for a `class_id`, records for all students in that class are created with `isPresent=false` by default. Teachers can update those records to mark presence.

Recent additions
- `Classroom` model with fields: `classname` (required), `hallname`, `environment`.
- Each `Classroom` includes a generated short `class_id` (6-char unique code) stored on the document. Note: API validation for student creation currently uses the `classname` (see below).
- Admin-only CRUD for Classrooms under `/api/admin/classes` (POST, GET, PUT/:id, DELETE/:id).
- Admin create endpoint: `POST /api/admin` (public during initial setup) — creates an Admin (name, email, password).

Quick start

1. Install dependencies:

```bash
npm install
```

2. Start MongoDB locally and optionally edit `.env`.

3. Run server:

```bash
npm run dev
```

API Endpoints (summary)

- `POST /api/auth/login` – body `{ role, email?, username?, password }` returns `{ token }`.
- Admin (requires `Authorization: Bearer <token>` and role `Admin`):
  - `POST /api/admin/teachers` – create teacher
  - `GET /api/admin/teachers` – list teachers
  - `DELETE /api/admin/teachers/:id` – delete teacher
  - `POST /api/admin/students` – create student (include `class_id`)
  - `GET /api/admin/students` – list students
  - `DELETE /api/admin/students/:id` – delete student
  - `POST /api/admin/attendances` – create attendance (body: `{ class_id, teacher_username, startTime, endTime }`) – automatically seeds `Record` rows for students in that class with `isPresent=false`
  - `GET /api/admin/attendances` – list attendances
  - `DELETE /api/admin/attendances/:id` – delete attendance + its records
  - `POST /api/admin` – create admin (allowed without token for initial setup). Body: `{ name, email, password }`
  - `POST /api/admin/classes` – create classroom `{ classname, hallname?, environment? }`
  - `GET /api/admin/classes` – list classrooms
  - `PUT /api/admin/classes/:id` – update classroom
  - `DELETE /api/admin/classes/:id` – delete classroom
  - `PUT /api/admin/teachers/:id` – update teacher (body: `{ username?, password? }`)
  - `PUT /api/admin/students/:id` – update student (body: `{ username?, password?, class_id? }`)

  Validation & Behavior changes
  - Creating a Student now requires a `class_id` value that matches an existing `Classroom.classname` (i.e. supply the classroom's `classname` when creating a student). If the referenced classroom does not exist the server responds with `404 Classroom not found`.
  - `createStudent` returns `400` when `class_id` is missing.
  - `updateStudent` validates the provided `class_id` (interpreted as `classname`) before saving and will return `404 Classroom not found` if invalid.

  Example — create student (supply the classroom `classname` in the `class_id` field):

  ```bash
  curl -X POST http://localhost:5000/api/admin/students \
    -H "Authorization: Bearer <ADMIN_TOKEN>" \
    -H "Content-Type: application/json" \
    -d '{"username":"s1","password":"pass","class_id":"Math101"}'
  ```

  Notes
  - Although each `Classroom` document contains a generated `class_id` code, the current API expects the `classname` value when creating/updating students and when counting students per class. `Student.class_id` stores the classroom's `classname` string.
  - Admin creation endpoint (`POST /api/admin`) remains intentionally open for initial setup; secure it after the first admin is created if desired.

Attendance creation validation
- When creating an attendance via `POST /api/admin/attendances` the API requires:
  - `class_id`: the target `Classroom.classname` (string) — the classroom must exist
  - `teacher_username`: the teacher must exist (the system will store the teacher's `username` on the attendance)
  - `startTime` (ISO datetime) — required

Example — create attendance (using teacher username and classname):

```bash
curl -X POST http://localhost:5000/api/admin/attendances \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"class_id":"Math101","teacher_username":"teacher1","startTime":"2026-02-05T09:00:00.000Z"}'
```

Migration note
- Existing `Classroom` documents created before this change do not have a `class_id`. Consider running a migration script to populate `class_id` for existing classrooms and update `Student.class_id` values accordingly. I can provide a migration script on request.

- Teacher (role `Teacher`):
  - `GET /api/teacher/attendances` – list attendances created by the logged-in teacher
  - `GET /api/teacher/attendances/:attendanceId/records` – list records for an attendance
  - `PUT /api/teacher/records/:id` – update a record (e.g., `{ isPresent: true }`)

- Student (role `Student`):
  - `GET /api/student/stats` – returns `{ present, absent }` counts for the logged in student

Notes
- Admin `id` is auto-incremented using `mongoose-sequence`.
- Student `class_id` is a string used to group students into a class; when creating attendance for a `class_id`, all students with that `class_id` get a default record row.

Sample requests (copy-pasteable)

Base URL (local):

```
http://localhost:5000
```

1) Login (get JWT)

POST /api/auth/login

Headers:

- `Content-Type: application/json`

Body examples:

- Admin (use email):

```json
{
  "role": "Admin",
  "email": "admin@example.com",
  "password": "adminpassword"
}
```

- Teacher:

```json
{
  "role": "Teacher",
  "username": "teacher1",
  "password": "password123"
}
```

- Student:

```json
{
  "role": "Student",
  "username": "student1",
  "password": "password123"
}
```

Sample curl (Teacher):

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"role":"Teacher","username":"teacher1","password":"password123"}'
```

2) Admin endpoints (replace <ADMIN_TOKEN> with token from login)

- Create Teacher: POST /api/admin/teachers

Headers:

- `Authorization: Bearer <ADMIN_TOKEN>`
- `Content-Type: application/json`

Body:

```json
{
  "username": "teacher2",
  "password": "secret"
}
```

curl:

```bash
curl -X POST http://localhost:5000/api/admin/teachers \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"username":"teacher2","password":"secret"}'
```

- Create Student: POST /api/admin/students

Body (include `class_id`):

```json
{
  "username": "student2",
  "password": "secret",
  "class_id": "class-1"
}
```

- Create Attendance (this auto-creates `Record` entries for all students in that `class_id` with `isPresent=false`): POST /api/admin/attendances

Body:

```json
{
  "class_id": "class-1",
  "teacher_username": "<TEACHER_USERNAME>",
  "startTime": "2026-02-03T09:00:00.000Z",
  "endTime": "2026-02-03T10:00:00.000Z"
}
```

Response will include the created attendance and the count of created records. Example curl:

```bash
curl -X POST http://localhost:5000/api/admin/attendances \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"class_id":"class-1","teacher_username":"teacher1","startTime":"2026-02-03T09:00:00.000Z"}'
```

3) Teacher endpoints (replace <TEACHER_TOKEN>)

- List attendances created by logged-in teacher: GET /api/teacher/attendances

curl:

```bash
curl -H "Authorization: Bearer <TEACHER_TOKEN>" http://localhost:5000/api/teacher/attendances
```

- Get Records for an attendance: GET /api/teacher/attendances/<attendanceId>/records

curl:

```bash
curl -H "Authorization: Bearer <TEACHER_TOKEN>" http://localhost:5000/api/teacher/attendances/<attendanceId>/records
```

- Update a Record (mark present): PUT /api/teacher/records/<recordId>

Body example:

```json
{
  "isPresent": true
}
```

curl:

```bash
curl -X PUT http://localhost:5000/api/teacher/records/<recordId> \
  -H "Authorization: Bearer <TEACHER_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"isPresent":true}'
```

4) Student endpoint (replace <STUDENT_TOKEN>)

- Get present/absent counts for logged-in student: GET /api/student/stats

curl:

```bash
curl -H "Authorization: Bearer <STUDENT_TOKEN>" http://localhost:5000/api/student/stats
```

Notes on usage

- To create an initial Admin user quickly you can insert directly into MongoDB (or I can add a seed endpoint). Example document for `admins` collection (password must be bcrypt-hashed):

```js
// Example (Node.js) to create admin with bcrypt
const bcrypt = require('bcrypt');
const Admin = require('./models/Admin');
const hashed = await bcrypt.hash('adminpassword', 10);
await Admin.create({ name: 'Admin', email: 'admin@example.com', password: hashed });
```

- Replace placeholders like `<ADMIN_TOKEN>`, `<TEACHER_TOKEN>`, `<recordId>`, `<attendanceId>`, and `<TEACHER_OBJECT_ID>` with real values from your DB or login responses.

