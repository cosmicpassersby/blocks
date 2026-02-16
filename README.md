# Blocks

A modern SvelteKit frontend starter with a carefully curated toolchain.

## Stack

- **Framework**: [SvelteKit](https://svelte.dev/docs/kit) + [Svelte 5](https://svelte.dev) (runes, snippets)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com) via `@tailwindcss/vite`
- **Components**: [shadcn-svelte](https://shadcn-svelte.com)-style components built on [Bits UI](https://bits-ui.com)
- **Linting**: [oxlint](https://oxc.rs/docs/guide/usage/linter) with strict rules
- **Formatting**: [Prettier](https://prettier.io) with Svelte + Tailwind plugins
- **Git Hooks**: [Husky](https://typicode.github.io/husky/) + [lint-staged](https://github.com/lint-staged/lint-staged)
- **Package Manager**: [pnpm](https://pnpm.io)

## Getting Started

```bash
pnpm install
pnpm dev
```

## Scripts

| Command             | Description                      |
| ------------------- | -------------------------------- |
| `pnpm dev`          | Start development server         |
| `pnpm build`        | Build for production             |
| `pnpm preview`      | Preview production build         |
| `pnpm check`        | Run svelte-check type checking   |
| `pnpm lint`         | Run oxlint                       |
| `pnpm format`       | Format all files with Prettier   |
| `pnpm format:check` | Check formatting without writing |

## Project Structure

```
src/
├── app.css                   # Tailwind v4 imports + design tokens
├── app.html                  # HTML template
├── app.d.ts                  # App type declarations
├── lib/
│   ├── utils.ts              # Utility functions (cn, tv)
│   └── components/
│       └── ui/               # shadcn-svelte style components
│           ├── button/
│           ├── card/
│           └── badge/
└── routes/
    ├── +layout.svelte        # Root layout
    └── +page.svelte          # Home page
```
