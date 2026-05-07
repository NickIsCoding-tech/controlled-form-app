# Controlled Form App

## 1. Project Overview

This project is a controlled form application built with React, Vite, Express, DynamoDB Local, DynamoDB Admin, and Docker Compose. The purpose of the project is to practice controlled user input, real-time validation, form-level validation, async persistence, and dynamic filtering.

The app allows users to submit a sign-up form with their name, email, phone number, and category. The form checks user input as the user types, prevents invalid submissions, saves valid submissions to DynamoDB through a local API, and allows users to filter saved sign-ups by category.

---

## 2. Assignment Requirements Covered

This project includes the following assignment requirements:

### 2.1 Controlled Form

The form uses a controlled component pattern. The form data is stored in a single `fields` state object.

The fields include:

- Name
- Email
- Phone Number
- Category

### 2.2 Real-Time Validation

The app uses a `fieldErrors` state object to store validation messages. Errors appear as the user types.

Examples of validation messages include:

- Name Required
- Invalid Email
- 10-digit Phone Required
- Category Required

### 2.3 Form-Level Validation

The app includes a `validate()` function that checks whether the entire form is valid.

The submit button is disabled until all fields are valid. This helps prevent user errors before the form is submitted.

### 2.4 Async Persistence

The app uses `useEffect()` to fetch the initial sign-up list from the local API when the component loads.

When the form is submitted, the app moves through save states:

- READY
- SAVING
- SUCCESS
- ERROR

The form only clears after the API save is successful.

### 2.5 Five-Second API Delay

The POST request in the API has a 5-second delay. During this time, the frontend shows a loading message so the user knows the form is saving.

### 2.6 Dynamic Filtering

The app includes a "Filter by Category" dropdown at the bottom of the page.

The filter uses the selected category to request matching data from the API. The backend queries DynamoDB using a Global Secondary Index, also known as a GSI.

### 2.7 Unit Testing

The project includes API unit tests. The database functions are stubbed so the tests do not depend on the real DynamoDB connection.

---

## 3. Tech Stack

### 3.1 Frontend

- React
- Vite
- JavaScript
- CSS

### 3.2 Backend

- Node.js
- Express.js
- AWS SDK for DynamoDB

### 3.3 Database

- DynamoDB Local
- DynamoDB Admin

### 3.4 Tools

- Docker
- Docker Compose
- Jest
- Supertest

---

## 4. Project Structure

controlled-form-app/
│
├── api/
│   ├── api.js
│   ├── db.js
│   ├── api.test.js
│   ├── Dockerfile
│   └── package.json
│
├── src/
│   ├── App.jsx
│   ├── App.css
│   └── main.jsx
│
├── Dockerfile
├── docker-compose.yml
├── package.json
└── README.md

---

## 5. Project Structure

From the project root, run:
docker compose up --build

## 6. Local URLs

Frontend:

http://localhost:5173

API:

http://localhost:3001

DynamoDB Local:

http://localhost:8000

DynamoDB Admin:

http://localhost:8001

## 7. API Endpoints

Get all sign-ups:
GET /api/signups

Create a new sign-up:
POST /api/signups

Example body:

{
  "name": "Nick",
  "email": "nick@example.com",
  "phone": "1234567890",
  "category": "Red"
}

Filter sign-ups by category:

GET /api/signups?category=Red

## 8. Form Validation Rules

The form uses validation to prevent bad input before submission.

Name validation:

Name Required

Email validation:

Invalid Email

Phone validation:

10-digit Phone Required

Category validation:

Category Required

## 9. Save Status Flow

The app uses save status values to show the user what is happening.

The save statuses are:

READY
SAVING
SUCCESS
ERROR

READY means the form is ready for input.

SAVING means the API request is still running.

SUCCESS means the form was saved.

ERROR means something went wrong.

## 10. DynamoDB and GSI

The DynamoDB table is named:
signups

The table uses id as the main partition key.

The project also uses a Global Secondary Index named:
category-index

The GSI allows the API to filter records by category.

## 11. Data Persistence

The project uses a Docker volume to persist DynamoDB data.

To stop the app without deleting saved data:
docker compose down

To restart the app:
docker compose up --build

Do not run this unless you want to delete the saved data:
docker compose down -v

The -v flag removes Docker volumes.

## 12. Running Tests

Go into the API folder:
cd api

Run:
npm test

The tests check API validation and route behavior while stubbing the database connection.

## 13. How the App Works

When the app loads, React uses useEffect() to fetch the existing sign-ups from the API.

When the user types, React updates the fields state object.

The validate() function checks the form values.

If a field is invalid, an error message appears next to that field.

The submit button stays disabled until the form is valid.

When the user submits the form, the frontend sends a POST request to the API.

The API waits 5 seconds, saves the item to DynamoDB, and sends the saved item back.

If the save is successful, the frontend clears the form and updates the sign-up list.

The filter dropdown sends a category query to the API.

The API uses the DynamoDB GSI to return matching records.

## 14. What I Learned

This project helped me better understand controlled components in React. I learned how each form input can be controlled by state and updated through one change handler. I also learned how to handle real-time validation and form-level validation. The project helped me see how validation improves the user experience by preventing errors before the form is submitted. I also practiced connecting a React frontend to a local API using useEffect(), fetch(), and async/await. On the backend, I learned how to use DynamoDB Local with Docker and how a Global Secondary Index can help filter data by category.

## 15. Hiccups and Challenges

One challenge was making sure the form only cleared after the API save was successful. I used save status values to track whether the app was ready, saving, successful, or in an error state. Another challenge was setting up DynamoDB persistence. When DynamoDB ran in memory, the saved sign-ups disappeared after the containers stopped. I fixed this by using a Docker volume for DynamoDB data. I also had to fix a DynamoDB file permission issue when using persistent storage.

## 16. Future Improvements

In the future, I would improve the styling and make the layout more polished. I would also add more frontend tests for invalid input, valid input, and submit button behavior. Another improvement would be adding edit and delete options for saved sign-ups. I would also add stronger backend validation and clearer error messages for the user.

## 17. Author

Nicholas Adams