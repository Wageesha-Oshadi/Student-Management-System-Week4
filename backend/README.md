# Student Management REST API

## Project Overview

The Student Management REST API is a backend application developed using Node.js, Express.js, and MySQL. It allows users to manage student information through RESTful API endpoints.

## Technologies Used

- Node.js
- Express.js
- MySQL
- MySQL2
- JavaScript
- Postman
- dotenv

## Features

- Register a new student
- Retrieve all registered students
- Update student details
- Delete student records
- MySQL database connectivity

## Project Structure

```text
student-management-rest-api/
│
├── config/
│   └── db.js
│
├── routes/
│   └── studentRoutes.js
│
├── screenshots/
│
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── server.js
└── README.md
```

## Database Configuration

Database Name: `student_management_api_db`

Table Name: `students`

The students table contains:

- id
- name
- email
- age
- course

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/students` | Register a student |
| GET | `/api/students` | Retrieve all students |
| PUT | `/api/students/:id` | Update student details |
| DELETE | `/api/students/:id` | Delete a student |

## Installation and Setup

1. Clone the repository.

```bash
git clone https://github.com/Wageesha-Oshadi/student-management-rest-api.git
```

2. Navigate to the project folder.

```bash
cd student-management-rest-api
```

3. Install dependencies.

```bash
npm install
```

4. Create a `.env` file and configure your MySQL database credentials.

5. Start the server.

```bash
node server.js
```

The server runs on:

`http://localhost:5000`

## API Testing

All CRUD operations were tested using Postman.

Screenshots of the API testing results are available in the `screenshots` folder.

## Author

Software Engineering Undergraduate