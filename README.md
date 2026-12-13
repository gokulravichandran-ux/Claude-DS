# Claude DS

A React design system built from the **Claude DS** Figma file: tokens, components and patterns written
from scratch, documented in Storybook and published as a package.

- **Storybook:** https://gokulravichandran-ux.github.io/Claude-DS/ (published from `main`)
- **Package:** `@gokulravichandran-ux/claude-ds` on GitHub Packages

## Using the package in an app

GitHub Packages always needs a token to install, even for public packages.

1. Create a GitHub personal access token (classic) with only the `read:packages` scope.
2. In your app, add an `.npmrc` (keep the token out of git; use an environment variable):

   ```ini
   @gokulravichandran-ux:registry=https://npm.pkg.github.com
   //npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
   ```

3. Install it with React 19:

   ```bash
   npm install @gokulravichandran-ux/claude-ds react react-dom
   ```

4. Load the styles once, then use the components:

   ```tsx
   import '@gokulravichandran-ux/claude-ds/styles.css';
   import { Button, PlusIcon } from '@gokulravichandran-ux/claude-ds';

   export function Example() {
     return <Button iconStart={<PlusIcon />}>Create report</Button>;
   }
   ```

Dark mode: set `data-theme="dark"` (or the `dark` class) on `<html>`. The font is Inter; load it in your app
(for example with `@fontsource/inter`).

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
| `npm run test:package`               | Install the packed package in a fresh app and test it    |

## How changes flow

1. Design changes are made in Figma.
2. A sync updates tokens and components here in a pull request.
3. CI checks types, lint, tests, accessibility and screenshots.
4. After review and merge, Storybook republishes and a release creates a new package version.

See [CLAUDE.md](./CLAUDE.md) for the full rules.

## Credits

See [NOTICE.md](./NOTICE.md).
