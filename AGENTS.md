# AGENTS.md

This file provides guidelines for agents working on this project.

## Project Overview

- **Framework**: React 19.3.1 with Vite 8.3.6
- **React Router**: v7 (`react-router-dom@^7.18.7`)
- **Styling**: Tailwind CSS 4.3.5
- **Package Manager**: npm
- **Source**: `frontend/` directory contains the React application

## Project Structure

```
frontend/
  src/
    main.jsx          # Root rendering, BrowserRouter, routes
    layouts/          # PublicLayout, UserLayout, AdminLayout
    pages/            # All page components
    components/       # Reusable UI components
    context/          # React contexts (Auth, MeeFood, API)
    utils/            # Utility functions
  package.json
  vite.config.js
```

## Getting Started

### Prerequisites
- Node.js >= 18.x
- npm >= 9.x

### Installation
```bash
npm install
```

### Running Development Server
```bash
npm run dev
```
Server runs at `http://localhost://5173` (default Vite port).

### Building for Production
```bash
npm run build
```

### Linting
```bash
npm run lint
```
Uses ESLint with React plugins. Pre-existing errors are in `KebijakanPrivasi.jsx`, `Kontak.jsx`, and `MetodePembayaran.jsx` (unrelated to this session's changes).

## Code Guidelines

### General Principles
1. **Minimal changes** - Only modify what's necessary for the task
2. **Preserve functionality** - Never change business logic, state management, or API integrations
3. **Maintain consistency** - Follow existing code patterns, typography, colors, and spacing
4. **No new dependencies** - Use existing libraries; avoid adding new packages unless essential

### React & Router Patterns
- Use `useNavigate()` for programmatic navigation
- Use `useLocation()` for accessing route state/pathname
- Use `useParams()` for route parameters
- BrowserRouter uses `scrollRestoration="manual"` - do not override this
- Navigation guards: `AuthRequiredRoute`, `ProtectedRoute`, `GuestRoute` in `main.jsx`

### Component Styling
- Use Tailwind CSS utility classes
- Font: Gilroy (project's primary font)
- Color palette uses Tailwind's default + project-specific colors (`#5B3FD9`, `#1F1F2E`, etc.)
- Card radius: `rounded-xl` consistently
- Avoid hardcoded colors - use existing Tailwind utilities

### Scroll Restoration (relevant to current work)
- `BrowserRouter scrollRestoration="manual"` is set in `main.jsx`
- Position is saved to `localStorage` key `scroll-pos-{pathname}` when leaving a page
- Position is restored from `localStorage` when page mounts
- Do not modify the scroll restoration logic in `main.jsx` unless explicitly required

## Recent Changes (this session)

### Scroll Restoration
- Added `scrollRestoration="manual"` to `BrowserRouter`
- Implemented `useScrollRestorationPerHalaman` hook
- Hook stores/restores scroll position in `localStorage` per pathname

### UI Improvements - TiketSaya.jsx
- Reduced text sizes for room name, desk, date
- Adjusted padding and spacing in ticket cards
- Compacted QR code size and wallet icon
- More compact "Bayar Sekarang" button

### UI Improvements - meeFood.jsx
- Reduced card padding (`p-3` → `p-2.5`)
- Smaller menu images (`h-28` → `h-24`)
- Compacted typography throughout menu cards
- Smaller plus/minus button dimensions

## Working with This Project

### Adding a New Page
1. Create component in `src/pages/`
2. Add route in `src/main.jsx` inside the appropriate `<Routes>` block
3. Use existing layout wrappers (`PublicLayout`, `UserLayout`, `AdminLayout`)
4. Register the new page in the route configuration

### Modifying Existing Pages
1. Read the current component structure
2. Make minimal targeted changes (typography, spacing, layout)
3. Run `npm run lint` to verify no new errors
4. Run `npm run dev` to verify visual changes

### Debugging
- Check `console` for API errors
- Use `useLocation()` to inspect route state/params
- LocalStorage key `scroll-pos-{pathname}` holds saved scroll positions
- Tailwind's `className` merging follows `clsx`-like behavior (last wins for conflicts)

## Directory Navigation Shortcuts

| Path | Description |
|------|-------------|
| `src/main.jsx` | Root router & scroll restoration |
| `src/layouts/` | Page layout wrappers |
| `src/pages/public/` | Public/unauthenticated pages |
| `src/pages/user/` | Authenticated user pages |
| `src/pages/admin/` | Admin dashboard pages |

## Agent Notes

- This project uses React 19 with React Router v7 - some patterns may differ from React 18/React Router v6
- The `main.jsx` file is the central point for route configuration and scroll management
- UI changes should be minimal and proportional - this project values clean, compact designs
- Always run `npm run lint` after making changes to catch unintended issues
- The `useScrollRestorationPerHalaman` hook is in `main.jsx` and manages scroll position globally