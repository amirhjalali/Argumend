# Argumend

## Invariants (Never Violate)

- Never name a winner, show a rationality score, or imply a verdict in UI or copy.
- Keep offline mode working without API keys or a database; never silently fall back to offline parsing after a live-model failure.
- Never log or persist pasted user text; never send user text to a third party unless its explicit opt-in env flag is enabled.
- Every factual figure needs a linked originating source covering the event; never fabricate quotes, positions, or claims about "every map".

## Fast Verification

Run targeted checks while iterating (Vitest, never `bun test`):

```bash
./node_modules/.bin/tsc --noEmit
./node_modules/.bin/eslint <changed-files> --max-warnings=0
./node_modules/.bin/vitest run <changed-tests> lib/copyStyle.test.ts lib/designSystemGuard.test.ts lib/clientServerBoundary.test.ts lib/apiRouteGuard.test.ts
```

Run full `bun run test:ci` and `bun run build` before opening a PR.
