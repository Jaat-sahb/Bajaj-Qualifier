# Bajaj Finserv Health Dev Challenge (Qualifier 1)

This repository contains the full-stack monorepo application developed for the Bajaj Finserv Health Qualifier Round 1.

## Tech Stack
- **Backend**: Node.js & Express.js
- **Frontend**: React.js (built via Vite)
- **Styling**: Modern, premium CSS (Glassmorphism & Dark Theme)

## Project Structure
```
├── package.json         # Root configuration & build pipeline
├── server.js            # Express server (serves APIs & React client)
├── .env.example         # Example configuration for environment variables
├── .gitignore           # Exclusions for dependencies, builds, and PDF files
├── README.md            # Project documentation
└── frontend/            # React.js application
    ├── src/
    │   ├── App.jsx      # Form handling, base64 reader, custom dropdown, and results
    │   ├── index.css    # Premium CSS design tokens & animations
    │   └── main.jsx
    ├── index.html
    └── package.json
```

## Setup & Running Locally

### 1. Install Dependencies
Run from the root directory to automatically install both root and frontend dependencies:
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory (based on `.env.example`):
```env
PORT=5000
USER_NAME="Harsh Poonia"
USER_EMAIL="harshpoonis231199@acropolis.in"
USER_ROLL_NUMBER="0827CS231101"
USER_DOB="27062006"
```

### 3. Build & Run
Compile the React frontend assets and start the integrated production server:
```bash
npm run build
npm start
```
Open `http://localhost:5000` in your browser.

## API Endpoints

### 1. `GET /bfhl`
Returns the status operation code.
- **Response**: `{"operation_code": 1}`

### 2. `POST /bfhl`
Processes user arrays and base64 file payloads.
- **Request Body**:
  ```json
  {
    "data": ["A", "1", "B", "2"],
    "file_b64": "data:image/png;base64,..."
  }
  ```
- **Response**: Contains status, user details, numbers array, alphabets array, highest lowercase alphabet, prime flag, and base64 file details.
