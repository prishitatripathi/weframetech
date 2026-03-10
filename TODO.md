# SnippetVault Implementation Plan

## Phase 1: Project Setup & Configuration
- [ ] Set up environment variables (.env.local)
- [ ] Configure TypeScript strict mode
- [ ] Set up Tailwind CSS
- [ ] Configure shadcn/ui components

## Phase 2: Database & Supabase
- [ ] Create Supabase client and types
- [ ] Set up database schema (profiles, snippets, tags, snippet_tags, snippet_shares)
- [ ] Configure RLS policies
- [ ] Create seed data

## Phase 3: Authentication
- [ ] Implement Supabase auth helpers
- [ ] Create auth context/hooks
- [ ] Build login page
- [ ] Build signup page
- [ ] Set up Next.js middleware for protected routes

## Phase 4: UI Components (shadcn/ui)
- [ ] Button, Input, Textarea, Select
- [ ] Sheet (detail panel)
- [ ] Dialog (delete confirmation)
- [ ] Popover (share menu)
- [ ] Badge, Switch, Separator
- [ ] Toast notifications
- [ ] Skeleton loading

## Phase 5: Core Features
- [ ] Snippet Dashboard with grid layout
- [ ] Snippet Cards
- [ ] Snippet Detail Panel (Sheet)
- [ ] Create/Edit Snippet Form
- [ ] Search and filter functionality

## Phase 6: Sharing Features
- [ ] Public URL sharing
- [ ] Share with specific users
- [ ] Export as Image
- [ ] Copy shareable link

## Phase 7: Public Pages
- [ ] Public snippet page (/s/[id])
- [ ] Public profile page (/u/[username])

## Phase 8: State Management
- [ ] TanStack Query setup (queries and mutations)
- [ ] Zustand store (UI state)
- [ ] Optimistic updates

## Phase 9: Polish & Edge Cases
- [ ] Loading states
- [ ] Empty states
- [ ] Error handling
- [ ] Responsive design

## Phase 10: Documentation & Deployment
- [ ] README with setup instructions
- [ ] Environment variables documentation
- [ ] Deploy to Vercel

