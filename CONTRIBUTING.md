# Contributing

Contributions that improve the existing example, its accuracy, and its reproducibility are welcome. For a proposed change, open an issue or pull request with the intended behavior, the current behavior, a minimal reproducer, and a small, focused diff.

## Local checks

Prerequisites: Node.js and npm (use Node 22 LTS for checks).

```sh
npm ci
npm run check
```

Run the relevant checks before opening a pull request. Report any checks you could not run and why. For provider or framework changes, identify the tested version and link to the current official documentation.

## Project boundaries

Test-mode onboarding and payment-flow examples. Keep validation and test-mode startup guards; never include cardholder data, live keys or transfers. Do not add unrelated services, paid dependencies, or production deployment scripts to a focused change. Use synthetic fixtures, clearly distinguish browser-only simulations from actual provider SDK behavior, and describe any external prerequisites.

Security-sensitive findings should follow [SECURITY.md](SECURITY.md), rather than a public issue.
