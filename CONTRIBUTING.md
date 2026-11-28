# Contributing

We welcome documented corrections, accessibility improvements, and small reproducible fixes.

1. Cite official provider documentation for every quota and pricing claim, with a review date.
2. Distinguish recurring free access, limited credits, paid plans, and local inference. Do not describe temporary trials as permanent or publish credentials.
3. Preserve the no-inference design: do not ask for API keys, send prompts or automatically fall back to a paid model.
4. Run `python scripts/build.py` and `node --test tests/core.test.js`. Add tests for new behavior and regenerate the single HTML artifact.
5. Report tested behavior separately from metadata claims and untested live/account-dependent behavior.
