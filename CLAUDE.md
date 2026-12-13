# Claude DS: rules for working in this repository

This repo is the code side of the **Claude DS** design system. The design side is the Figma file
`EsdsWlGCQQvVZ3N3GBWCYs` ("Claude DS"). Figma decides; code follows.

## Golden rules

1. **Figma is the source of design truth.** Changes start in Figma and are synced here. Never invent a
   colour, size, radius, shadow or font in code.
2. **Every value is a token.** A Figma variable path with `/` replaced by `-` is its CSS variable:
   `accent/soft/foreground` → `--accent-soft-foreground`. A group's own value is `<group>/base` in Figma
   and drops `/base` in code (`accent/base` → `--accent`).
3. **Generated files are never hand-edited.** Token CSS and the Tailwind theme are generated from the
   committed Figma snapshot by script. To change a token, change Figma and run the sync.
4. **Components are written from scratch** (no UI component libraries). Behaviour (keyboard, focus,
   ARIA) is our responsibility and must be covered by `play()` tests in stories.
5. **Names mirror Figma.** Component names, variant property names and values match the Figma component
   sets (e.g. Figma `variant=primary, size=md` → `<Button variant="primary" size="md">`).

## Every component ships with

- `src/components/<Name>/<Name>.tsx`: the component (typed props, `forwardRef` not needed in React 19)
- `src/components/<Name>/<Name>.stories.tsx`: every variant and state from Figma, with `play()` tests
  for interaction, keyboard and focus
- `src/components/<Name>/<Name>.mdx`: docs from the Figma doc frame (purpose, when to use, do's and
  don'ts, accessibility, tokens)
- an export in `src/index.ts`
- a changeset (`npm run changeset`)

## Checks that must pass (CI runs all of them)

Run `npm run verify` before every push (all checks below except the visual test). Never push after running only part of it.

```bash
npm run format:check && npm run lint && npm run typecheck
npx vitest run --project unit        # scripts and pure logic
npx vitest run --project storybook   # every story: render, play() test, axe accessibility (errors fail)
npm run build && npm run build-storybook
node tests/package/run.mjs           # packs the package, installs it in a fresh app, type-checks and renders
npm run test:visual                  # screenshot comparison, Light and Dark (baselines made on CI)
```

Locally, set `CHROME_PATH=/usr/bin/google-chrome` if Playwright's own Chromium is not installed.

## Tokens

- Snapshot: `figma/tokens.json` (exported from Figma; never edit by hand).
- Generated: `src/styles/tokens.css` (CSS variables, Light on `:root`, Dark on `[data-theme="dark"]` / `.dark`) and
  `src/styles/theme.css` (Tailwind `@theme`; Tailwind's default colours, radii, text sizes and shadows are removed,
  so only token utilities exist: `bg-accent`, `text-muted`, `rounded-xl`, `shadow-surface`, `text-sm`).
- Commands: `npm run tokens` (regenerate), `npm run tokens:check` (CI drift check), `npm run tokens:checksum`.
- Focus rings are variables, not utilities: `box-shadow: var(--focus-ring)` / `var(--focus-field-ring)`.

## Icons

- Manifest: `figma/icons.json` lists every Figma icon (`Icon/<name>`) in board order with its artwork source
  (`@gravity-ui/icons`, `simple-icons`, HeroUI, or SVG exported from Figma for custom icons).
- Generated: `src/icons/icons.generated.tsx` (`HouseIcon`, `LogoXIcon`… and the `icons` registry).
  Commands: `npm run icons`, `npm run icons:check`.
- Use `<Icon name="house" />` (matches Figma instance swaps) or the named component. Icons are decorative
  (`aria-hidden`) unless given a `title`. Colour is `currentColor`; size defaults to 16.

## Figma sync (triggered by the owner)

1. Run `figma/export-snapshot.js` in the Figma file (Figma MCP `use_figma`), save the JSON pretty-printed as
   `figma/tokens.json`.
2. Run `figma/checksum.js` in Figma and `npm run tokens:checksum` here; the two must match exactly.
3. `git diff figma/tokens.json` and list every difference (added, removed, renamed, changed values).
4. Run `figma/export-icons.js`; add new icons to `figma/icons.json`, remove deleted ones, then `npm run icons`.
5. `npm run tokens`; update or add components, stories, docs and tests for structural changes.
6. Open a pull request with the change summary; CI must be green; the owner reviews and merges.
7. Add a changeset: patch (fix), minor (new component, variant, token), major (rename or removal).

## Workflow

- One branch and one pull request per step or change. The owner reviews and merges every PR.
- Visual baseline screenshots are created by CI only (Linux) and committed back to the PR branch.
- Releases: every merge to `main` with pending changesets makes the release workflow open (or update) the
  "Release: version packages" PR. Merging that PR publishes the new version to GitHub Packages and creates a
  GitHub release. Never publish by hand.
- Files only used by stories (sample data) are named `*.fixtures.ts` so they stay out of the package.
