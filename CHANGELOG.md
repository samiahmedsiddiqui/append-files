# append-files changelog

## 1.1.0 - Dec 29, 2026

### Fix

- Dependent scripts no longer need an `id`: each script waits for its own script to load, so they always load in order.
- Dependents of an inline script are appended. They used to wait for a "load" event that inline scripts never fire.
- Stylesheets accept `url` as well as `href`, as the README described.
- An entry without a URL or inline code is skipped, instead of adding an empty tag or a style that contains "undefined".
- Input that is not a list, and calls on the server where there is no `document`, no longer throw an error.
- Inline code is set as text instead of HTML.

### Enhancement

- New attributes: `type`, `integrity`, `crossOrigin` and `nonce` for scripts and stylesheets, and `media` for stylesheets.
- Both functions return the elements they added.
- TypeScript types.

### Maintenance

- Added tests (Node.js's built-in test runner with jsdom) and ESLint.
- Package details now point to TrunkCode.

## 1.0.0 - Sep 26, 2019

- Initial release.
