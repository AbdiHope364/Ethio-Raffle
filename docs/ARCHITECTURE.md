# EthioLuck Architecture

EthioLuck is structured as a modern high-performance monorepo using Turborepo and pnpm workspaces.

## Repository Structure

```
ethioluck/
├── apps/
│   ├── web/        # Next.js App Router for public users & participants
│   ├── admin/      # Next.js App Router for admin management dashboard
│   ├── agent/      # Next.js App Router for point-of-sale agent portal
│   └── api/        # NestJS REST & WebSocket API backend
│
├── services/
│   ├── worker/     # Node.js worker service for async jobs
│   └── draw-engine/# Provably fair random draw generation engine
│
├── packages/
│   ├── database/   # Prisma ORM & PostgreSQL database connection client
│   ├── types/      # Core TypeScript interfaces & domain models
│   ├── validation/ # Zod validation schemas across apps & API
│   ├── auth/       # Authentication utilities, JWT, & authorization rules
│   ├── api-client/ # Type-safe client wrapper for API integration
│   ├── ui/         # Shared Tailwind CSS UI component library
│   ├── config/     # Base tsconfig, Tailwind, and ESLint configurations
│   └── utils/      # Common helper functions (formatting, security, etc.)
│
└── docs/           # System documentation & architecture specifications
```

## Tech Stack Overview

- **Monorepo Manager**: Turborepo + pnpm Workspaces
- **Language**: TypeScript 5.7+
- **Frontend Framework**: Next.js 15 (App Router, React 19)
- **Backend Framework**: NestJS 10+
- **Database & ORM**: PostgreSQL + Prisma ORM
- **Styling**: Tailwind CSS 3.4+
