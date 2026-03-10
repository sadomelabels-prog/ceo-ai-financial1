# CEO AI - Financial Management System

A comprehensive financial management application designed for South African small businesses, featuring automated transaction tracking, compliance calendar, cash flow analysis, and real-time financial insights.

## Features

- **Financial Dashboard** - Real-time metrics including revenue, expenses, net profit, and tax estimates
- **Transaction Management** - Easy entry, categorization, and filtering of financial transactions
- **Compliance Calendar** - SARS and CIPC deadline tracking with automated reminders
- **Cash Flow Analysis** - Visual charts showing income vs expenses trends
- **User Authentication** - Secure login with role-based access control (Admin/User)
- **Responsive Design** - Optimized for desktop and mobile devices
- **Dramatic UI** - Modern cinematic design with teal and burnt orange aesthetics

## Tech Stack

- **Frontend**: React 19, Tailwind CSS 4, TypeScript
- **Backend**: Express.js, tRPC, Node.js
- **Database**: MySQL/TiDB with Drizzle ORM
- **Authentication**: OAuth 2.0
- **Deployment**: Railway.app

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm (or npm/yarn)
- MySQL database

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd ceo-ai-financial
```

2. Install dependencies:
```bash
pnpm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Run database migrations:
```bash
pnpm drizzle-kit generate
pnpm drizzle-kit migrate
```

5. Seed sample data (optional):
```bash
node seed-db.mjs
```

6. Start development server:
```bash
pnpm dev
```

The app will be available at `http://localhost:3000`

## Deployment to Railway

### Quick Deploy (Recommended)

1. Go to [Railway.app](https://railway.app)
2. Click **"New Project"** → **"Deploy from GitHub"**
3. Select this repository
4. Railway will automatically detect the Node.js setup
5. Configure environment variables in Railway dashboard
6. Deploy!

### Environment Variables Required

- `DATABASE_URL` - MySQL connection string
- `JWT_SECRET` - Session signing secret
- `VITE_APP_ID` - OAuth application ID
- `OAUTH_SERVER_URL` - OAuth provider URL
- `NODE_ENV` - Set to `production`

## Project Structure

```
├── client/              # React frontend
│   ├── src/
│   │   ├── pages/      # Page components
│   │   ├── components/ # Reusable UI components
│   │   └── lib/        # Utilities and hooks
│   └── public/         # Static assets
├── server/             # Express backend
│   ├── routers.ts      # tRPC procedures
│   ├── db.ts           # Database queries
│   └── _core/          # Core infrastructure
├── drizzle/            # Database schema and migrations
└── shared/             # Shared types and constants
```

## Development

### Running Tests

```bash
pnpm test
```

### Type Checking

```bash
pnpm check
```

### Building for Production

```bash
pnpm build
```

## Database Schema

### Transactions Table
- `id` - Primary key
- `userId` - Foreign key to users
- `type` - 'income' or 'expense'
- `category` - Transaction category
- `amount` - Amount in ZAR
- `description` - Transaction details
- `transactionDate` - Date of transaction
- `createdAt` / `updatedAt` - Timestamps

### Compliance Events Table
- `id` - Primary key
- `userId` - Foreign key to users
- `eventType` - 'SARS' or 'CIPC'
- `title` - Event title
- `dueDate` - Deadline
- `description` - Event details
- `completed` - Completion status

## Features Coming Soon

- FNB bank integration for automated transaction imports
- Advanced reporting and analytics
- Multi-currency support
- Automated tax calculations
- Email notifications for compliance deadlines

## Support

For issues or questions, please create an issue in the repository.

## License

MIT

---

**Built with React, Express, and TypeScript**
