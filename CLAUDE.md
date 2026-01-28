# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start development server at http://localhost:3000
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
npx tsc --noEmit # Type check without emitting files
```

## Architecture

This is a Next.js 16 post-adjudication claims review application using the App Router, React 19, TypeScript, and Tailwind CSS v4.

### Directory Structure

- `src/app/` - Next.js App Router pages and layouts
- `src/components/` - React components (Dashboard, ClaimsTable, ClaimDetail)
- `src/context/` - React Context for state management (ClaimsContext)
- `src/data/` - Mock data (claims.ts)
- `src/prompts/` - AI prompts for claim review assistance
- `src/schemas/` - Zod validation schemas
- `src/types/` - TypeScript type definitions

### Key Patterns

**State Management**: Uses React Context (`ClaimsContext`) to manage claims state globally. The provider wraps the app in `layout.tsx`.

**Styling**: Uses CSS custom properties defined in `globals.css` for theming (Anthropic-inspired warm cream/coral palette). Components use inline `style` props with CSS variables rather than Tailwind utility classes for theme colors.

**Data Flow**:
- `ClaimsContext` holds all claims and provides `updateClaimStatus` method
- `Dashboard` filters claims and manages selected claim state
- `ClaimsTable` handles pagination, sorting, and view mode (table/cards)
- `ClaimDetail` displays claim info and review form

### Theme Variables

Colors are defined as CSS custom properties in `globals.css`:
- `--cream`, `--cream-dark` - Background colors
- `--coral`, `--coral-light`, `--coral-dark` - Accent colors
- `--charcoal`, `--charcoal-light` - Text colors
- `--warm-gray`, `--warm-gray-light` - Secondary text
- `--border`, `--border-dark` - Border colors
