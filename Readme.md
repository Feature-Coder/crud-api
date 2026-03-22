# CRUD API (RS School NodeJS)

A simple RESTful CRUD API built with Fastify, TypeScript, and ES Modules.
This project implements a fully functional in-memory database and features horizontal scaling via the Node.js cluster API.

## Prerequisites

- Node.js >= 24.0 (or matching runtime)
- `bun` or `npm` package manager

## Installation

1. Clone the repository and navigate into the folder.
2. Install the dependencies:

   ```bash
   npm install
   ```

3. Create your environment configuration:
   Rename `.env.example` to `.env` and specify your desired `PORT` (default is 4000).

## Available Scripts

- `npm run start:dev` — Starts the development server with Hot-Module-Reload using `tsx watch`.
- `npm run build` — Compiles the TypeScript source code into the `dist/` folder.
- `npm run start:prod` — Runs the compiled production build from `dist/index.js` (runs build automatically).
- `npm run start:multi` — Starts the Load Balancer. It spawns standard workers (one per CPU core) on ports `PORT + n` and handles requests using a round-robin proxy. Database state is synchronized across all workers via an IPC-driven Service Layer.
- `npm run test` — Runs the API test suite using Vitest.
- `npm run lint` — Runs the Biome linter to verify strict typing and coding standards.

## API Endpoints

All endpoints respond strictly with `application/json`.

- **GET** `/api/products` - Retrieves the list of all products.
- **GET** `/api/products/:id` - Retrieves a single product by its UUID.
- **POST** `/api/products` - Creates a new product.
  - Required Body Fields: `name` (string), `description` (string), `price` (number).
- **PUT** `/api/products/:id` - Updates an existing product by its UUID.
- **DELETE** `/api/products/:id` - Deletes a product by its UUID.

## Architecture Guidelines

- **Controller-Service-Repository Pattern**: The application architecture isolates the fastify HTTP routes from the raw data access via an intermediary strict-typed Service logic layer to enforce the Single Responsibility Principle.
