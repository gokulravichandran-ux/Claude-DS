# Claude DS

A React design system built from the **Claude DS** Figma file: tokens, components and patterns written
from scratch, documented in Storybook and published as a package.

- **Storybook:** https://gokulravichandran-ux.github.io/claude-ds/ (published from `main`)
- **Package:** `@gokulravichandran-ux/claude-ds` on GitHub Packages (from the first release)

## Getting started (contributors)

```bash
npm ci
npm run storybook      # opens the component showroom on http://localhost:6006
```

| Command                              | What it does                                             |
| ------------------------------------ | -------------------------------------------------------- |
| `npm run storybook`                  | Run Storybook locally                                    |
| `npm run build`                      | Build the package into `dist/`                           |
| `npm run build-storybook`            | Build the static Storybook site                          |
| `npm test`                           | Unit tests + story tests (interaction and accessibility) |
| `npm run test:visual`                | Screenshot comparison of every story, Light and Dark     |
| `npm run lint` / `npm run typecheck` | Code quality checks                                      |
| `npm run changeset`                  | Describe a change for the next version                   |

## How changes flow

1. Design changes are made in Figma.
2. A sync updates tokens and components here in a pull request.
3. CI checks types, lint, tests, accessibility and screenshots.
4. After review and merge, Storybook republishes and a release creates a new package version.

See [CLAUDE.md](./CLAUDE.md) for the full rules.

## Credits

See [NOTICE.md](./NOTICE.md).
