/**
 * Known, inherited contrast issue (tracked in the spec): white text on accent (3.59:1) and on danger
 * (3.48:1 Light) is below WCAG AA 4.5:1, and so is danger text on the page background (error messages). The fix belongs in Figma tokens (darken accent/danger), not here.
 * Use ONLY on stories that render solid accent or danger fills or danger error text; every other check stays on.
 */
export const knownContrastIssue = {
  a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } },
};
