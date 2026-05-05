# AgroPoint – API Documentation

Base URL: `http://localhost:5000/api`
Auth: Bearer JWT in `Authorization` header

## Auth Routes `/api/auth`
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | /register | No | Register new user (farmer or consumer) |
| POST | /login    | No | Login with email/phone + password |
| POST | /logout   | Yes | Logout |
| POST | /switch-role | Yes | Switch active role |
| GET  | /me       | Yes | Get current user profile |

## Product Routes `/api/product`
| Method | Path | Role | Description |
|---|---|---|---|
| GET  | /feed       | Any  | Get product feed (nearby first) |
| GET  | /search?q=  | Any  | Multilingual product search |
| GET  | /my         | Farmer| My products |
| POST | /           | Farmer| Create product |
| GET  | /:id        | Any  | Get product by ID |
| PUT  | /:id        | Farmer| Update product |
| DELETE | /:id      | Farmer| Delete product |

## Analytics Routes `/api/analytics`
| Method | Path | Role | Description |
|---|---|---|---|
| GET | /farmer/stats      | Farmer | Dashboard stats |
| GET | /farmer/monthly    | Farmer | Monthly revenue chart data |
| GET | /farmer/categories | Farmer | Crop category pie chart data |

## Cart Routes `/api/cart`
| Method | Path | Role | Description |
|---|---|---|---|
| GET    | /             | Consumer | Get cart |
| POST   | /add          | Consumer | Add to cart |
| PATCH  | /update/:id   | Consumer | Update quantity |
| DELETE | /remove/:id   | Consumer | Remove item |
| DELETE | /clear        | Consumer | Clear entire cart |
