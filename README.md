# Smart Banking & Financial Management System

A portfolio-ready full-stack MVP built with:
- React + Vite (JavaScript)
- Java 17 + Spring Boot
- MySQL
- Python + Flask + scikit-learn (fraud/anomaly scoring)

## Features
- Add, view, and delete transactions
- Categorize expenses
- Create monthly category budgets
- Dashboard totals and category breakdown
- Python fraud-risk scoring service; high-risk transactions are flagged
- Demo data and local development setup

> This is an educational demo. It does not connect to banks, process payments, or provide production-grade fraud/security controls. Use fictional data only.

## Requirements
- Node.js 18+
- Java 17+
- Maven 3.9+
- MySQL 8+
- Python 3.10+

## 1. Database
Create a MySQL database and user (or use your own credentials):

```sql
CREATE DATABASE smart_banking;
```

Update `backend/src/main/resources/application.properties` with your MySQL username/password.

## 2. Start the Python ML service
```bash
cd ml-service
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate
pip install -r requirements.txt
python app.py
```
Runs at `http://localhost:5001`.

## 3. Start Spring Boot
Open a second terminal:
```bash
cd backend
mvn spring-boot:run
```
API runs at `http://localhost:8080`.

## 4. Start React
Open a third terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite (normally `http://localhost:5173`).

## API overview
- `GET /api/transactions`
- `POST /api/transactions`
- `DELETE /api/transactions/{id}`
- `GET /api/budgets`
- `POST /api/budgets`
- `GET /api/dashboard`
- `POST /api/fraud/score` (Spring Boot calls the Python service)

## Suggested next upgrades
1. Add Spring Security + JWT authentication and role-based access.
2. Add pagination, validation, audit logs, and automated tests.
3. Replace demo anomaly scoring with a properly trained, evaluated model and a labeled dataset.
4. Add Docker Compose, CI/CD, and deployment configuration.
