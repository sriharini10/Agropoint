# AgroPoint – Deployment Guide

## Prerequisites
- Node.js >= 16
- MongoDB >= 5.0
- npm >= 8

## Local Development Setup

```bash
# 1. Clone repository
git clone https://github.com/your-org/agropoint.git
cd agropoint

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Edit .env with your values

# 4. Start development server
npm run dev

# App runs at: http://localhost:5000
# API health: http://localhost:5000/api/health
```

## Environment Variables
See `.env.example` for all required variables.

## Production Deployment
- Use PM2 for process management
- Set `NODE_ENV=production`
- Use MongoDB Atlas for cloud database
- Configure SMTP for email notifications
- Set up Razorpay for payments

## Frontend
- Frontend files are served as static files by Express
- No separate build step required for vanilla HTML/CSS/JS
