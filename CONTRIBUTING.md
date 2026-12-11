# Contributing

Thanks for helping keep Zwiftalizer working. This is a spare-time project, so reviews are best
effort with no promised response time.

## What's welcome

- **Parser fixes** when Zwift changes the `Log.txt` format and something stops being detected.
- **Diagnostic rule fixes** in `docs/DIAGNOSTICS.txt`: wrong thresholds, outdated advice, new
  hardware. Edit that file only; the files in `docs/diagnostics/` are generated from it by the
  build and are not committed.
- **Rider page fixes** in `docs/index.html`: clearer instructions, accessibility, browser bugs.

Please open an issue before starting anything bigger, such as new features or new dependencies.
The project deliberately has no runtime dependencies and no server.

## Not a support forum

For help with your own setup, use the [rider page](https://mhanney.github.io/zwiftalizer/) with
ChatGPT, Claude or Gemini. Issues are for bugs in the parser, the rules or the page.

## Privacy: never commit a real log

A Zwift `Log.txt` contains your email address, player ID and other personal details. When you
report a parser bug or add a test:

- Include only the few lines needed to show the problem.
- Replace email addresses, player IDs, names and IP addresses with fake values
  (e.g. `rider@example.com`, `123456`).
- Don't attach whole log files to issues or pull requests.

## Pull requests

1. Add or update a test that fails without your change, using a sanitised log excerpt.
2. Run the checks, which must all pass:

   ```sh
   npm install
   npm test
   npm run typecheck
   npm run lint
   npm run build
   ```

3. Don't commit the built bundle, `docs/zwiftalizer.mjs`. It is ignored by git, and a pull
   request that includes it fails the checks. The bundle is built from `src/` and deployed by
   GitHub Actions when a pull request is merged, so the page only ever runs reviewed source.
4. Keep each pull request to one change, and explain the problem it fixes.

Code style: TypeScript with explicit types and no `any`. `npm run lint` enforces the rest.

## Licensing

By contributing, you agree your contribution is licensed under the same terms as the file you
change: [AGPL-3.0](LICENSE) for code, [CC BY-SA 4.0](LICENSE-DOCS) for `docs/DIAGNOSTICS.txt`.
