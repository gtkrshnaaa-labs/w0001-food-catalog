# Verification Evidence

Project-local proof packages for UI audits and task delivery.

## Structure

```text
tests/verifications/
├── GLOBAL_VERIFICATION.md
├── GLOBAL_VERIFICATION.pdf
├── global-manifest.json
└── tasks/
    └── task-001-joyful-food-catalog/
        ├── VERIFICATION.md
        ├── VERIFICATION.pdf
        ├── manifest.json
        ├── SEAL.sha256
        ├── capture-data.json
        ├── playwright-results.json
        └── screenshots/
```

## Rules

- Only sealed 100/100 packages appear in the global report.
- Every screenshot carries a score, goal verdict, and intent verdict.
- The minimum score for the package is the minimum score of its required screenshots.
- Any sub-100 result requires a fix, a rerun, fresh screenshots, new scores, a new revision, and regenerated Markdown, PDF, manifest, seal, and global report.
- The manifest seal is the SHA-256 of the compact JSON serialization of the manifest without its `seal` field.

## Reproduce

With the container running on `http://127.0.0.1:4310`:

```bash
node tests/e2e/capture-evidence.js
npx playwright test --reporter=json > tests/verifications/tasks/task-001-joyful-food-catalog/playwright-results.json
node tests/e2e/finalize-evidence.js
```

`finalize-evidence.js` verifies every screenshot hash, score, verdict, and test result before sealing. It refuses to seal a package that is not a clean 100/100 pass.
