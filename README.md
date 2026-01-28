# Claims Review

A post-adjudication claims review dashboard built with Next.js, React, and TypeScript.

## Features

- **Dashboard** with statistics for pending, upheld, overturned, and escalated claims
- **Claims Table** with sorting, pagination, and search
- **Card View** alternative layout for claims display
- **Claim Detail Panel** showing patient, provider, financial, and coding information
- **Review Workflow** to uphold, overturn, or escalate claims with notes

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **UI**: React 19, Tailwind CSS 4
- **Language**: TypeScript
- **Styling**: Anthropic-inspired theme with warm cream and coral accents

## Project Structure

```
src/
├── app/           # Next.js App Router (pages, layouts, styles)
├── components/    # React components
├── context/       # React Context for state management
├── data/          # Mock claims data
├── prompts/       # AI prompts for claim review assistance
├── schemas/       # Zod validation schemas
└── types/         # TypeScript type definitions
```
