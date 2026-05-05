# AgroPoint – Database Schema Design

## Overview
MongoDB (Mongoose) with modular, scalable collection design.

## Collections

| Collection   | Purpose |
|---|---|
| users        | Central user (multi-role: farmer + consumer) |
| farmers      | Farmer-specific profile (experience, farm type) |
| consumers    | Consumer-specific profile (preferences, saved farmers) |
| products     | Crop listings with multilingual tags |
| carts        | Consumer shopping cart (multi-farmer support) |
| orders       | Purchase orders with line items |
| equipments   | Farmer equipment for rental |
| rentalorders | Equipment rental transactions |
| resources    | Resource sharing (seeds, fertilizers, tools) |
| connections  | Farmer-to-farmer network connections |
| chats        | Real-time messages (farmer↔consumer, farmer↔farmer) |
| notifications| In-app notifications |
| reviews      | Product and farmer reviews |

## Key Design Decisions
- **Multi-role**: One User document can have roles: ['farmer', 'consumer']
- **activeRole**: Tracks currently selected role to enforce single-role session
- **Multilingual search**: Products have `nameTa` (Tamil) and `searchTags[]` for bilingual search
- **Location-based**: All entities store city/state/lat/lng for nearby discovery
- **Experience Stars**: Auto-calculated in Farmer model pre-save hook
- **Cart**: Embedded items array grouped by farmerId on frontend
