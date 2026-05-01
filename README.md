# FreeCare Connect - Setup Instructions

FreeCare Connect is a full-stack application built with **React**, **Express**, and **SQLite**. Follow these steps to set up and run the project locally using VS Code.

## Prerequisites

Ensure you have the following installed on your machine:
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [npm](https://www.npmjs.com/) (usually comes with Node.js)
- [VS Code](https://code.visualstudio.com/)

## Getting Started

### 1. Extract the Project
If you downloaded this project as a ZIP, extract it to a folder on your computer.

### 2. Open in VS Code
1. Launch **VS Code**.
2. Go to `File > Open Folder...` and select the project directory.

### 3. Install Dependencies
Open the integrated terminal in VS Code (`Ctrl + ` ` or `View > Terminal`) and run:
```bash
npm install
```

### 4. Configure Environment Variables
1. Create a new file named `.env` in the root directory.
2. Copy the contents from `.env.example` into `.env`.
3. Provide your **GEMINI_API_KEY** (if you plan to use AI features) and update the **APP_URL** to `http://localhost:3000`.

### 5. Run the Application
In the terminal, run the development server:
```bash
npm run dev
```

The application will start on **http://localhost:3000**.

## Project Functionality

- **Database**: The app uses `better-sqlite3`. A file named `freecare.db` will be automatically created in the root directory on the first run.
- **Frontend**: The React application is served via Vite middleware from the Express server.
- **Backend API**: The Express server handles authentication, resident tracking, donation records, and statistics.

## Default Credentials
For the initial login during development:
- **Admin**: `admin` / `admin123`
- **Staff**: `staff` / `staff123`

## Troubleshooting
- If you see `tsx: not found`, ensure you ran `npm install`.
- If the port `3000` is already in use, you can change the `PORT` constant in `server.ts`.
