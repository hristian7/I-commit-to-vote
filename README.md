# Async AI Product Architect

Replace stakeholder meetings with AI-driven async interviews. Gather requirements from multiple stakeholders in parallel, then get a dev-ready PRD.

## How It Works

1. **Create a project** — Describe what you want to build and list your stakeholders (name, email, role)
2. **Share interview links** — Each stakeholder gets a unique link to an AI-powered interview tailored to their role
3. **Stakeholders complete interviews** — The AI asks 8-12 role-specific questions with suggested answers (A/B/C/D) plus a free-text option
4. **Generate PRD** — Once all interviews are done, AI synthesizes everything into a comprehensive Product Requirements Document with consensus items and flagged conflicts

## Tech Stack

- **Framework**: Next.js 15 (App Router, TypeScript)
- **Database**: PostgreSQL + Drizzle ORM
- **AI**: Claude API (Anthropic)
- **Styling**: Tailwind CSS

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL (via Docker or local install)
- Anthropic API key

### Setup

```bash
# Install dependencies
npm install

# Start PostgreSQL (using Docker)
docker compose up -d

# Create .env.local from example
cp .env.example .env.local
# Edit .env.local with your ANTHROPIC_API_KEY

# Run database migrations
npx drizzle-kit generate
npx drizzle-kit migrate

# Start development server
npm run dev
```

Visit http://localhost:3000 to create your first project.

## Project Structure

```
src/
  app/                    # Next.js App Router pages and API routes
    api/projects/         # Project CRUD + PRD generation
    api/interviews/       # Interview state + message handling
    project/[ownerToken]/ # Owner dashboard
    interview/[token]/    # Stakeholder interview chat
  db/
    schema.ts             # Drizzle ORM schema (projects, stakeholders, messages)
    index.ts              # Database connection
  lib/
    claude.ts             # Claude API client
    prompts.ts            # AI prompt templates
  components/             # React components (form, chat, PRD viewer, etc.)
```
