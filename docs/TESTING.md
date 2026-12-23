# Testing Guide

Credence Frontend uses [Vitest](https://vitest.dev/) with [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) and [jsdom](https://github.com/jsdom/jsdom) to unit-test components and hooks.

## Running tests

```bash
npm run test          # single run (CI)
npm run test:watch    # watch mode (development)
npm run coverage      # single run with coverage report
npm run test:e2e      # Playwright browser tests
```

## Configuration and shared setup

Vitest uses `src/test-setup.ts` as its single active setup file (configured in
`vite.config.ts`). It runs before each test file and provides jest-dom
matchers, the shared browser API polyfills, and test isolation.

After every test, the setup resets the shared API query cache, identity epoch,
idempotency replay entries, offline outbox state, wallet adapter registry,
Freighter SDK module cache, API rate limiter, and rate-limit notice. It also
clears both `localStorage` and `sessionStorage`, and restores real timers.
Tests should not depend on state left behind by an earlier test.

Every test starts with a fail-closed `fetch` mock. An unmocked request rejects
with an error containing the requested URL (for example,
`Unmocked fetch in test: /api/example`) instead of reaching the network.
Tests that need HTTP responses must explicitly stub `fetch` in the test.
The global fetch stub is removed after each test and freshly installed before
the next one.

The obsolete `src/test/setup.ts` file has been removed; do not add references
to it. Keep setup changes in `src/test-setup.ts`.

## Path alias

The `@` alias resolves to `src/`, matching the app configuration:

```ts
import AmountInput from '@/components/AmountInput'
import { useFocusTrap } from '@/hooks/useFocusTrap'
```

## File naming

Co-locate test files with their source files using the `.test.tsx` /
`.test.ts` suffix.

## Rendering components

Use RTL's `render` directly. Wrap with `MemoryRouter` when the component
uses React Router hooks or `<Link>`:

```tsx
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

function renderWithRouter(ui: React.ReactElement, { path = '/' } = {}) {
  return render(<MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>)
}
```

## User interactions

Prefer `userEvent` over `fireEvent` because it simulates full browser event
sequences. Use `fireEvent` only for low-level DOM events.

## Mocking browser APIs

The shared setup provides `matchMedia` and `ResizeObserver`. Stub APIs such
as clipboard explicitly in the tests that use them. Use `vi.stubGlobal` for
globals and allow the shared teardown to remove those stubs after each test.

## Coverage

Run `npm run coverage` to generate a text summary and an `lcov` report.
Per-file thresholds are enforced in `vite.config.ts`; a missed threshold
causes a non-zero exit code and fails CI.

## Conventions

- One `describe` per component or hook; nest groups for logical behaviours.
- Use plain-English `it` descriptions.
- Globals are auto-imported when `globals: true` is enabled; explicit imports
  are also fine.
- Keep tests independent: arrange all required state in the test itself and
  explicitly mock every network request.
- Co-locate tests with source; do not add `__tests__` directories.
