# Changesets

Every pull request that changes the published package adds a changeset:

```bash
npm run changeset
```

Pick the bump: **patch** (fix), **minor** (new component, variant or token), **major** (breaking change:
renamed or removed component, prop or token). The release workflow turns changesets into a version and
changelog, then publishes to GitHub Packages.
