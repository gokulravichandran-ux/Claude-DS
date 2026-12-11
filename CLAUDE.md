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

```bash
npm run format:check && npm run lint && npm run typecheck
npx vitest run --project unit        # scripts and pure logic
npx vitest run --project storybook   # every story: render, play() test, axe accessibility (errors fail)
npm run build && npm run build-storybook
npm run test:visual                  # screenshot comparison, Light and Dark (baselines made on CI)
```

Locally, set `CHROME_PATH=/usr/bin/google-chrome` if Playwright's own Chromium is not installed.

## Figma sync (triggered by the owner)

1. Read the Figma file (variables, text styles, effect styles, components with variants and properties).
2. Compare with the committed snapshot in `figma/` and list every difference.
3. Regenerate tokens by script; update or add components, stories, docs and tests for structural changes.
4. Open a pull request with the change summary; CI must be green; the owner reviews and merges.
5. Add a changeset: patch (fix), minor (new component, variant, token), major (rename or removal).

## Workflow

- One branch and one pull request per step or change. The owner reviews and merges every PR.
- Visual baseline screenshots are created by CI only (Linux) and committed back to the PR branch.
- The package stays `"private": true` until the first release step.
