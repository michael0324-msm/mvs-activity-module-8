# Student Register API

## Description

A Student Management backend built with Node.js, Express, MongoDB, and Mongoose. It supports creating, listing, filtering, viewing, updating, and deleting student records.

## Features

- Create a student
- List students with pagination (10 students per page by default)
- Filter students by Student ID
- View one student by MongoDB record ID
- Update and delete a student
- Input validation and centralized error handling

## Technologies

- Node.js
- Express
- MongoDB
- Mongoose
- dotenv
- Postman

## Installation

1. Open this folder in a terminal.
2. Install packages with `npm install`.
3. Confirm that MongoDB is running.
4. Copy `.env.example` to `.env` if `.env` does not exist.
5. Run `npm start`.
6. Open `http://localhost:3002`.

## Environment variables

```text
PORT=3002
MONGO_URI=mongodb://127.0.0.1:27017/studentDB
```

## API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/students?page=1&limit=10` | List students with pagination |
| GET | `/api/students?studentId=2026-001` | Filter by Student ID |
| GET | `/api/students/:id` | Get one student by MongoDB record ID |
| POST | `/api/students` | Create a student |
| PUT | `/api/students/:id` | Update a student |
| DELETE | `/api/students/:id` | Delete a student |

## Student request body

```json
{
  "studentId": "2026-001",
  "name": "Maria Santos",
  "email": "maria@example.com",
  "course": "BSIT",
  "yearLevel": 4
}
```

## Test cases

| Test | Expected result |
| --- | --- |
| Create valid student | `201 Created` |
| Duplicate Student ID or email | `409 Conflict` |
| Invalid or missing field | `400 Bad Request` |
| Get invalid MongoDB record ID | `400 Bad Request` |
| Get unknown record ID | `404 Not Found` |
| Pagination | Response includes `pagination` metadata |
