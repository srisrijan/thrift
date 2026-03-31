# Thrift Store Website (Full Stack)

A complete thrift marketplace built with:
- Frontend: HTML, CSS, vanilla JavaScript
- Backend: Node.js + Express
- Database: MySQL (`mysql2`)
- Auth: Session-based authentication with `express-session`

## Project Structure

```text
project-root/
├── backend/
│   ├── server.js
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Order.js
│   │   └── OrderItem.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── productController.js
│   │   ├── cartController.js
│   │   └── orderController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── cartRoutes.js
│   │   └── orderRoutes.js
│   ├── middleware/
│   │   └── auth.js
│   ├── schema.sql
│   ├── seed.js
│   ├── package.json
│   └── .env
├── frontend/
│   ├── index.html
│   ├── register.html
│   ├── login.html
│   ├── buyer/
│   │   ├── products.html
│   │   ├── product-detail.html
│   │   ├── cart.html
│   │   └── orders.html
│   ├── seller/
│   │   └── dashboard.html
│   ├── about.html
│   ├── contact.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── api.js
│       ├── components.js
│       ├── auth.js
│       ├── main.js
│       ├── products.js
│       ├── product-detail.js
│       ├── cart.js
│       ├── orders.js
│       └── seller-dashboard.js
└── README.md
```

## Design System

- Headings: `Playfair Display`
- Body: `Inter`
- Primary: `#CC6B47`
- Background: `hsl(30, 25%, 97%)`
- Accent: `hsl(140, 20%, 90%)`
- Foreground: `hsl(20, 15%, 12%)`
- Muted: `hsl(30, 15%, 93%)`

## Prerequisites

- Node.js 18+
- MySQL 8+

## Setup

1. Install backend dependencies:

```bash
cd backend
npm install
```

2. Configure environment variables in `backend/.env`:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=thrift_store
SESSION_SECRET=replace_with_a_secure_secret
NODE_ENV=development
```

3. Create schema:

```bash
mysql -u root -p < schema.sql
```

4. Seed demo data:

```bash
npm run seed
```

5. Start server:

```bash
npm run start
```

Open:
- `http://localhost:5000/index.html`

## Demo Accounts

After seeding:
- Buyer: `buyer@example.com` / `buyer123`
- Seller: `seller@example.com` / `seller123`

## API Summary

### Auth
- `POST /api/register`
- `POST /api/login`
- `GET /api/logout`
- `GET /api/me`

### Products
- `GET /api/products?category=&minPrice=&maxPrice=`
- `GET /api/products/:id`
- `POST /api/products` (seller only)
- `PUT /api/products/:id` (seller owner only)
- `DELETE /api/products/:id` (seller owner only)

### Cart & Orders
- `GET /api/cart` (buyer only)
- `POST /api/cart` (buyer only)
- `DELETE /api/cart/:productId` (buyer only)
- `POST /api/checkout` (buyer only)
- `GET /api/orders` (buyer only)
- `GET /api/seller/orders` (seller only)
- `GET /api/seller/products` (seller only helper endpoint for dashboard)

## Security Notes

- Passwords are hashed using `bcrypt`.
- Session auth uses `express-session` and HTTP-only cookies.
- This project currently uses in-memory session storage for simplicity.
- For production, replace with a persistent store (for example, `connect-session-sequelize` or `connect-mysql`) and secure cookie settings (`secure: true` behind HTTPS).

## Notes

- Frontend is served statically from Express (`frontend/`).
- Cart data is stored in user session.
- Checkout is simulated (no payment gateway integration).
