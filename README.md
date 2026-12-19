# StockPilot – Inventory Management System

StockPilot is a full-stack inventory management system designed to help businesses manage products, monitor stock levels, track purchases, manage suppliers and maintain accurate inventory records.

## Features

- **Authentication:** Secure login with role-based access control.
- **Dashboard:** Overview of inventory statistics and business activity.
- **Product Management:** Create, view, update and manage products.
- **Inventory Management:** Track stock levels and record stock movements.
- **Supplier Management:** Manage supplier information.
- **Purchase Management:** Record purchases and automatically update inventory quantities.
- **User Management:** Manage system users, roles and account status.
- **Reports:** View inventory statistics, low-stock products, recent purchases and stock movements.
- **Audit Logs:** Track important activities performed within the system.

## Technology Stack

### Backend
- NestJS
- Prisma ORM
- PostgreSQL (Supabase)
- TypeScript
- JWT Authentication

### Frontend
- React
- TypeScript
- Vite
- CSS
- Axios
- React Router

## Project Structure

```text
StockPilot/
├── backend/
│   ├── prisma/
│   └── src/
│       ├── audit/
│       ├── auth/
│       ├── common/
│       ├── inventory/
│       ├── products/
│       ├── purchases/
│       ├── reports/
│       ├── suppliers/
│       └── users/
│
├── frontend/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── layouts/
│       ├── pages/
│       └── services/
│
└── README.md
```

## User Roles

StockPilot supports three user roles:

- **ADMIN:** Full system administration and user management.
- **MANAGER:** Access to operational management and reporting features.
- **STAFF:** Access to permitted product and inventory operations.

## Getting Started

### Prerequisites

- Node.js
- pnpm
- PostgreSQL database

### Installation

Clone the repository:

```bash
git clone https://github.com/koech-aaron/StockPilot.git
cd StockPilot
```

Install dependencies and configure the backend and frontend according to their respective project configurations.

Configure the required environment variables before starting the application.

## Project Status

The core backend and frontend functionality has been implemented. Deployment and further improvements are planned.

## Author

**Koech Aaron**

GitHub: [koech-aaron](https://github.com/koech-aaron)

---

*StockPilot – Inventory Management Made Simple.*
