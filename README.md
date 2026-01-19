# Internal Issue Tracker

A private internal website where employees can report and track technical problems.

## Features

- **User Authentication**: Secure login system for employees
- **Issue Reporting**: Submit issues with category, priority, description, and location
- **Dashboard**: View all issues with filtering by status, priority, and category
- **Issue Tracking**: Track issue status from Open to Resolved
- **Assignment**: Assign issues to technicians
- **Comments**: Add updates and comments to issues
- **Status History**: Full audit trail of status changes
- **Admin Panel**: User management for administrators

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Database**: SQLite with Prisma ORM
- **Authentication**: NextAuth.js
- **Styling**: Tailwind CSS
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

After cloning, first add a `.env` file in the root folder and copy into it the same content as in `.env.example` so that the site works correctly.


1. Install dependencies:
```bash
npm install
```

2. Generate Prisma client:
```bash
npm run db:generate
```

3. Create the database and run migrations:
```bash
npm run db:push
```

4. Seed the database with sample data:
```bash
npm run db:seed
```

5. Start the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Demo Accounts

| Role       | Email                       | Password    |
|------------|----------------------------|-------------|
| Admin      | admin@company.com          | admin123    |
| Technician | tech.it@company.com        | tech123     |
| Employee   | jane.doe@company.com       | employee123 |

## Issue Categories

- IT / Technology
- HVAC / Climate Control
- Plumbing
- Electrical
- Furniture
- Other

## Priority Levels

- Low
- Medium
- High
- Urgent

## Status Workflow

1. **Open** - Issue reported, awaiting assignment
2. **In Progress** - Being worked on by technician
3. **On Hold** - Temporarily paused
4. **Resolved** - Issue fixed
5. **Closed** - Verified and closed

## User Roles

- **Employee**: Can report issues and add comments
- **Technician**: Can manage and resolve issues
- **Admin**: Full access including user management

## Project Structure

```
src/
├── app/
│   ├── (protected)/      # Authenticated routes
│   │   ├── dashboard/    # Main dashboard
│   │   ├── issues/       # Issue pages
│   │   └── admin/        # Admin pages
│   ├── api/              # API routes
│   └── login/            # Login page
├── components/           # React components
├── lib/                  # Utilities and config
└── types/                # TypeScript types
```
