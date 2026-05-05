# AgroPoint – System Architecture

## Overview
AgroPoint is a full-stack, multilingual agriculture marketplace connecting Farmers and Consumers in India. The architecture is modular, scalable, and follows MVC/Clean Architecture patterns.

## Tech Stack
| Layer     | Technology |
|---|---|
| Frontend  | HTML5, CSS3, Vanilla JS (Modular) |
| Backend   | Node.js, Express.js |
| Database  | MongoDB with Mongoose ODM |
| Auth      | JWT (JSON Web Tokens) |
| Real-time | Socket.io (Chat) |
| Payments  | Razorpay |
| Email     | Nodemailer (SMTP) |
| i18n      | Custom JSON-based translation (EN + Tamil) |

## Key Architectural Decisions

### Multi-Role System
- Same user (email/password) can be Farmer or Consumer
- `roles[]` array stores all assigned roles
- `activeRole` field tracks currently active session role
- Role selection screen after login if user has multiple roles

### Modular Frontend
- Each feature lives in `frontend/modules/<module>/`
- Each module has `pages/`, `css/`, `js/`
- Shared: `css/global.css`, `js/api.js`, `js/utils.js`, `js/validation.js`
- Components: `navbar.html`, `footer.html`, `sidebar.html` (shared)

### Modular Backend
- Each feature lives in `backend/modules/<module>/`
- Each module has `controllers/`, `services/`, `routes/`, `validators/`
- Single `server.js` registers all module routes under `/api/<module>`

### Multilingual Search
- Products store `name` (English) + `nameTa` (Tamil) + `searchTags[]`
- MongoDB text index on these fields
- Crop dictionary maps EN↔Tamil for transparent search

### Experience Star System
- 1–3 years → ⭐ (1 star)
- 4–7 years → ⭐⭐
- 8–12 years → ⭐⭐⭐
- 13–20 years → ⭐⭐⭐⭐
- 20+ years  → ⭐⭐⭐⭐⭐
