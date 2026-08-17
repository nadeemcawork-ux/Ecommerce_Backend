-> E-commerce REST API

Backend REST API for a basic e-commerce application, built with Node.js, Express, MongoDB/Mongoose, and JWT authentication.

-> Tech Stack

* Runtime: Node.js + Express
* Database: MongoDB + Mongoose
* Auth: JWT (jsonwebtoken) + bcryptjs for password hashing
* Validation: Zod
* Security: Helmet, express-mongo-sanitize, express-rate-limit
* Logging: Morgan

-> Project Structure


src/
├── config/        # DB connection
├── models/        # Mongoose schemas (User, Category, Product, Order)
├── controllers/    # Route handler logic
├── routes/         # Express route definitions
├── middleware/      # Auth, validation, error handling
├── utils/          # Helpers (ApiError, asyncHandler, category tree logic, JWT, seed script)
└── validators/      # Zod request-validation schemas


-> Live Demo

Deployed on Render: https://ecommerce-backend-glby.onrender.com/api

Note: Render free-tier instances spin down after inactivity, so the first request after 
idle time may take 30-60 seconds to respond. Health check: 
https://ecommerce-backend-glby.onrender.com/api/health

-> Setup & Run Instructions

* Option 1: Clone & Run Locally

1. Clone the repo and install dependencies:
   
   npm install
   

2. Copy `.env.example` to `.env` and fill in your values:
   
   cp .env.example .env
   

3. Ensure MongoDB is running locally, or set `MONGO_URI` to a MongoDB Atlas connection string.

4. Run in development mode:
  
   npm run dev
   

5. The API will be available at:

   http://localhost:2000/api

   (port is configurable via `PORT` in `.env`)

* Option 2: Use the Live Deployment

No setup required — the API is already deployed and running on Render. Use the base URL 
above with the Postman collection or any HTTP client.

-> Seeding an Admin Account

The public `/register` endpoint always creates `customer`-role accounts by design (a user should never be able to grant themselves admin via a public API). To create the first admin account:

1. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`
2. Run:
  
   npm run seed:admin
   
3. Log in with those credentials via `POST /api/auth/login` to get an admin token.

-> Authentication

Protected routes require a header:

Authorization: Bearer <token>

Obtain a token via `POST /api/auth/register` (auto-issues a token) or `POST /api/auth/login`.

-> API Endpoints

* Health
| Method | Endpoint | Access |

| GET | /api/health | Public |

* Auth
| Method | Endpoint | Access | Description |

| POST | /api/auth/register | Public | Register a new user (always role: customer) |

| POST | /api/auth/login | Public | Login, returns JWT |

| GET | /api/auth/me | Private | Get logged-in user's profile |

| PATCH | /api/auth/me | Private | Update own profile (name, phone, address) |

* Users (Admin)
| Method | Endpoint | Access | Description |

| GET | /api/users | Admin | List users (filter by role/isActive, paginated) |

| PATCH | /api/users/:id/status | Admin | Activate/deactivate a user |

* Categories
| Method | Endpoint | Access | Description |

| GET | /api/categories | Public | Flat list of all categories |

| GET | /api/categories/tree | Public | Full nested category hierarchy |

| POST | /api/categories | Admin | Create a category (optionally with `parent`) |

| PATCH | /api/categories/:id | Admin | Update a category (rejects moves that would create a circular reference) |

| DELETE | /api/categories/:id | Admin | Delete a category (blocked if it has subcategories) |

=> Design note — multi-level categories:** each category stores only a single `parent` reference (not a `children` array). This is the standard "parent-reference" tree pattern in MongoDB — it supports unlimited nesting depth with no schema changes, and moving a category to a new parent is a single-field update. The full tree (`/tree`) and product category-filtering (parent → includes all descendants) are both built by fetching all categories in one query and recursively walking the parent relationships in memory, avoiding repeated per-level database queries. Before any parent change, the API walks up the proposed new parent's ancestor chain to confirm the category being moved doesn't appear in it — this is what prevents circular relationships.

* Products
| Method | Endpoint | Access | Description |

| GET | /api/products | Public | List active products — supports `search`, `category`, `minPrice`, `maxPrice`, `sort`, `page`, `limit` |

| GET | /api/products/:id | Public | Get a single product |

| GET | /api/products/admin | Admin | List all products regardless of status |

| POST | /api/products | Admin | Create a product |

| PATCH | /api/products/:id | Admin | Update a product |

| DELETE | /api/products/:id | Admin | Delete a product |

Filtering by a parent category (e.g. `?category=<electronicsId>`) automatically includes products from every subcategory beneath it.

* Orders
| Method | Endpoint | Access | Description |

| POST | /api/orders | Private | Place an order (stock validated, price/total calculated server-side) |

| GET | /api/orders/my | Private | View your own orders |

| GET | /api/orders/:id | Private | View a single order (own order, or any order if admin) |

| GET | /api/orders | Admin | View all orders (filter by `status`, paginated) |

| PATCH | /api/orders/:id/status | Admin | Update order status |

**Design note — order & stock handling:** order creation runs inside a MongoDB transaction. Stock is decremented using an atomic conditional update (`stock: { $gte: quantity }`) rather than a plain read-then-write, closing the race-condition window where two simultaneous orders could oversell the same stock unit. If any item in the order fails (insufficient stock, invalid product), the entire transaction is rolled back — no partial orders or partial stock deductions are possible. Prices are always looked up server-side from the Product collection and snapshotted onto the order; the client never supplies price.

-> Bonus Features Implemented

=> MongoDB transactions / atomic stock handling (order creation)
=> Rate limiting (stricter on auth routes, general limit on the rest  of the API)
=> Request logging (Morgan)
=> Database indexing — `User.email` (unique), `Category.parent`/`slug`, `Product` text index (search) + category/status/price compound index, `Order` user+createdAt/status


-> Postman Collection


See postman_collection.json in the repo root. Import into Postman and set the baseUrl
collection variable to either:
- Live: https://ecommerce-backend-glby.onrender.com/api
- Local: http://localhost:2000/api (default)

-> Environment Variables

See `.env.example` for the full list of required variables.
