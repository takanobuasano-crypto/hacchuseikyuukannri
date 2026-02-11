# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` - Start development server at http://localhost:3000
- `npm run build` - Build for production
- `npm run start` - Run production build
- `npm run lint` - Run ESLint

## Architecture

This is a Next.js 16 application using the App Router with TypeScript and Tailwind CSS v4.

### Project Structure

- `src/app/` - App Router pages and layouts. Each folder represents a route segment.
- `src/app/layout.tsx` - Root layout wrapping all pages
- `src/app/page.tsx` - Home page component
- `public/` - Static assets served at root URL

### Key Conventions

- **Import alias**: Use `@/*` to import from `src/` (e.g., `import { Component } from "@/components/Button"`)
- **Styling**: Tailwind CSS v4 with PostCSS. Global styles in `src/app/globals.css`
- **TypeScript**: Strict mode enabled. Types auto-generated for routes in `.next/types/`
