# 🌾 AgroPoint – Agriculture Marketplace

> **Connecting Farmers & Consumers Directly** | விவசாயிகளையும் நுகர்வோரையும் நேரடியாக இணைக்கிறோம்

AgroPoint is a multilingual, full-stack web application that connects farmers and consumers in India. Built with scalability and accessibility in mind, it supports English and Tamil, multi-role accounts, equipment rental, real-time chat, and AI-powered chatbot assistance.

## 🚀 Key Features
- **Multi-Role Auth** – Same account for Farmer & Consumer (one at a time)
- **Multilingual** – Full English + Tamil support with bilingual search
- **Product Marketplace** – Farmers list crops; consumers browse and order
- **Organic Toggle** – Instantly mark and filter organic crops
- **Equipment Rental** – Farmer-to-farmer equipment sharing
- **Farmer Network** – Connect, message, and share resources
- **AI Chatbot (AgroBot)** – FAQ-based assistant in EN & Tamil
- **Demand Alerts** – Notify farmers of high-search crops in their area
- **Analytics Dashboard** – Revenue charts, category distribution
- **Cart & Orders** – Multi-farmer cart with delivery optimization

## 📁 Project Structure
```
AgroPoint/
├── frontend/         # HTML + CSS + JS (modular)
│   ├── modules/      # Feature modules (auth, farmer, consumer, …)
│   ├── components/   # Shared navbar, footer, sidebar
│   ├── css/          # Global styles
│   ├── js/           # Shared utilities
│   └── i18n/         # en.json + ta.json translations
├── backend/          # Node.js + Express (modular)
│   ├── modules/      # Feature modules (auth, product, order, …)
│   ├── middleware/   # Auth + Role guards
│   └── config/       # DB + env config
├── database/         # Mongoose models + seed data
├── docs/             # Architecture, API docs, deployment
└── package.json
```

## ⚡ Quick Start
```bash
npm install
cp .env.example .env  # Add your MongoDB URI + JWT secret
npm run dev           # http://localhost:5000
```

## 🌍 Language Support
| English | Tamil |
|---|---|
| Tomato | தக்காளி |
| Paddy | நெல் |
| Millets | கேழ்வரகு |

## 📊 Tech Stack
Node.js · Express · MongoDB · JWT · Vanilla JS · Chart.js · Socket.io
