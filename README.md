# Expense Tracker Application

A full-stack web application designed to help users efficiently track and manage their personal expenses, budgets, and transactions. 

🚀 **[Open Expense Tracker in Browser](http://localhost:3000)** *(Note: Both backend and frontend servers must be running locally)*

## Features

- **Transaction Management**: Easily add, edit, and categorize your daily expenses and income.
- **Budget Tracking**: Set monthly budgets per category to keep your spending in check.
- **Custom Categories**: Create, customize, and manage income and expense categories.
- **Data Visualization**: View charts and statistics about your spending habits.
- **Recurring Transactions**: Support for managing fixed and recurring expenses.
- **SMS Transaction Synchronization**: (If applicable) Sync features to keep track of spending automatically.

## Tech Stack

**Frontend:**
- React.js (Create React App)
- Recharts (for Data Visualizations)
- React Router (for routing)
- Axios (for API requests)

**Backend:**
- Node.js & Express.js
- MongoDB & Mongoose (Database & ORM)
- JSON Web Tokens (JWT) & bcrypt.js (Authentication & Security)

## Installation and Setup

### Prerequisites
- [Node.js](https://nodejs.org/) installed
- MongoDB installed or a [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster URI

### 1. Clone the repository
```bash
git clone https://github.com/kunjalpatel833/expense_tracker.git
cd expense_tracker
```

### 2. Backend Setup
```bash
cd Backend
npm install
```
Create a `.env` file in the `Backend` directory and define your environment variables (e.g., `PORT`, `MONGO_URI`, `JWT_SECRET`).

Start the backend development server:
```bash
npm run dev
```
The backend will typically run on `http://localhost:5001`.

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```
Start the frontend development server:
```bash
npm start
```
The frontend will typically run on `http://localhost:3000`.

## License
ISC
