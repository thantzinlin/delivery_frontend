# Delivery Management Frontend

This project is a frontend-only Delivery Management System admin dashboard built with Angular and styled using Tailwind CSS. It is designed to consume RESTful APIs for managing users, roles, menus, and role-menu mappings.

## Features

-   **Authentication**: Login functionality with JWT-based authentication.
-   **Role-based Access Control**: Routes are protected using authentication and role-based guards (e.g., admin access for user and role management).
-   **Core Layout**: Responsive layout with top navigation bar and header for authenticated users.
-   **Dashboard**: Overview dashboard with quick links to admin features.
-   **User Management**: View system users (read-only listing).
-   **Role Management**: Create, edit, and delete roles (Admin access required).
-   **Menu Management**: Create, edit, and delete menus (Admin access required).
-   **Role-Menu Mapping**: Assign menus to roles (Admin access required).

## Assumptions

-   A backend API server is running and accessible at `http://localhost:8080/api/`.
-   The backend uses JWT (JSON Web Tokens) for authentication.
-   RESTful endpoints are available as specified in the backend API documentation.

## Setup Instructions

Follow these steps to set up and run the Delivery Management frontend application locally.

### 1. Prerequisites

Ensure you have the following installed:

-   Node.js (LTS version recommended)
-   npm (comes with Node.js) or Yarn
-   Angular CLI (`npm install -g @angular/cli`)

### 2. Install Dependencies

Navigate to the project directory and install the required Node.js packages:

```bash
cd delivery_frontend
npm install
# or
# yarn install
```

### 3. Backend API URL Configuration

The application expects the backend API to be available at `http://localhost:8080/api/`. This can be configured in the environment files:

-   `src/environments/environment.ts` (for development)
-   `src/environments/environment.prod.ts` (for production)

The `apiUrl` variable in these files should point to your backend's base URL.

```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api' // Adjust if your backend is on a different URL/port
};
```

### 4. Development Server

Run the application in development mode:

```bash
ng serve
```

Open your browser and navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

### 5. Build for Production

To build the project for production, use:

```bash
ng build
```

The build artifacts will be stored in the `dist/` directory.

## Usage

### Login

Use the login page (`http://localhost:4200/login`) to authenticate.

**Example Credentials (if using a default backend setup):**

-   **Admin**: `username: admin`, `password: admin123` (or as configured in your backend)

After successful login, you will be redirected to the dashboard.

### Navigation

Use the top navigation bar to navigate through different sections of the Delivery Management dashboard:

-   **Dashboard**: Overview with quick links to admin features.
-   **Users**: View system users (Admin only).
-   **Roles**: Manage roles (Admin only).
-   **Menus**: Manage menus (Admin only).
-   **Role-Menu Mapping**: Assign menus to roles (Admin only).

### Logout

Click the "Logout" button in the header to end your session.
