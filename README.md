# FinanceFlow – Personal Finance Tracker

A full-stack personal finance management application that helps users track income and expenses, manage monthly budgets, analyze spending patterns, and monitor their financial activities through an interactive dashboard.

**Demonstration:** https://drive.google.com/file/d/1o8Gsdhwqvwv60hwBSNRYjegj3-8fSuVd/view?usp=sharing

**Live Demo:** [FinanceFlow](https://financeflow-jj3p7zix3-kaipachaturyareddy7275-codes-projects.vercel.app)

**Backend API:** [FinanceFlow Backend](https://financeflow-backend-k21j.onrender.com)

---

## Features

### Authentication and Security
- User registration and login.
- Password hashing using bcryptjs.
- JWT-based authentication.
- Protected routes.
- User-specific financial data.

### Transaction Management
- Add income and expense transactions.
- Edit existing transactions.
- Delete transactions.
- Categorize transactions.
- Add transaction descriptions and dates.
- Search transactions.
- Filter by transaction type, category, and date.

### Dashboard
- View total balance.
- Track total income.
- Monitor total expenses.
- View recent transactions.
- Refresh financial information.

### Financial Analytics
- Visual representation of income and expenses.
- Interactive charts using Recharts.
- Category-based spending analysis.
- Spending trend visualization.

### Budget Management
- Set monthly budgets.
- Track monthly expenses.
- Calculate remaining budget.
- Monitor budget utilization.
- View budget status.

### User Interface
- Modern dark-themed dashboard.
- Responsive layout.
- Interactive components.
- Lucide icons.
- Clean navigation and user-friendly experience.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| Charts | Recharts |
| Icons | Lucide React |
| HTTP Client | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JSON Web Tokens |
| Password Security | bcryptjs |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |

---

## Architecture

```text
                 USER
                   |
                   v
          React Frontend
             (Vercel)
                   |
                   | Axios / REST API
                   |
                   v
          Express.js Backend
              (Render)
                   |
          -------------------
          |        |        |
          v        v        v
       Routes  Middleware Controllers
                   |
                   v
             Mongoose ODM
                   |
                   v
             MongoDB Atlas
```

---

## Project Structure

```text
Personal-Finance-Tracker/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AddTransaction.jsx
│   │   │   ├── EditTransaction.jsx
│   │   │   ├── BudgetCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   │
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   └── Dashboard.jsx
│   │   │
│   │   ├── services/
│   │   │   └── api.js
│   │   │
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```

---

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/kaipachaturyareddy7275-code/Sclaria_Internship_Personal_Finance_Tracker.git
```

```bash
cd Sclaria_Internship_Personal_Finance_Tracker
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory.

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

---

## API Overview

Base URL:

```text
https://financeflow-backend-k21j.onrender.com/api
```

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Authenticate a user |

### Transactions

| Method | Endpoint | Description |
|---|---|---|
| GET | `/transactions` | Retrieve user transactions |
| POST | `/transactions` | Create a transaction |
| PUT | `/transactions/:id` | Update a transaction |
| DELETE | `/transactions/:id` | Delete a transaction |

### Budgets

| Method | Endpoint | Description |
|---|---|---|
| POST | `/budgets` | Create or update a monthly budget |
| GET | `/budgets` | Retrieve budget information |

*Protected endpoints require a valid JWT authentication token. Exact request parameters and response formats depend on the backend implementation.*

---

## Environment Variables

### Backend

| Variable | Description |
|---|---|
| `PORT` | Backend server port |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used for JWT authentication |
| `CLIENT_URL` | Allowed frontend origin for CORS |

### Frontend

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL |

**Important:** Never commit `.env` files, API secrets, database credentials, or JWT secrets to GitHub.

---

## Deployment

FinanceFlow is deployed using Vercel, Render, and MongoDB Atlas.

| Component | Platform | Status |
|---|---|---|
| Frontend | Vercel | Deployed |
| Backend | Render | Deployed |
| Database | MongoDB Atlas | Connected |

**Live Application:**  
https://financeflow-jj3p7zix3-kaipachaturyareddy7275-codes-projects.vercel.app

**Backend:**  
https://financeflow-backend-k21j.onrender.com

**Health Check:**  
https://financeflow-backend-k21j.onrender.com/health

---

## Future Enhancements

- Export financial reports to CSV and PDF.
- Recurring transaction management.
- Advanced analytics and spending insights.
- Email-based financial reports.
- Improved automated testing.
- Enhanced security and input validation.
- Performance optimization and code splitting.

---

## Learning Outcomes

Through this project, I gained practical experience in:

- Full-stack web application development.
- Building RESTful APIs using Express.js.
- Integrating MongoDB with Mongoose.
- Implementing JWT-based authentication.
- Managing application state in React.
- Creating interactive dashboards and charts.
- Deploying frontend and backend applications.
- Configuring environment variables and CORS.
- Connecting a deployed application to a cloud database.

---

## Author

**Chaturya Reddy Kaipa**

Computer Science Undergraduate  
Vasavi College of Engineering

[GitHub](https://github.com/kaipachaturyareddy7275-code)

---

## License

This project is developed for educational and portfolio purposes.
