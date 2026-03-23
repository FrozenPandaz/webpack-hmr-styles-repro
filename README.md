# webpack HMR broken with separate styles entry after tapable 2.3.1

## Bug

When using `webpack-dev-server` with `hot: true` and a separate `styles` entry point, `styles.js` throws:

```
Error: [HMR] Hot Module Replacement is disabled.
```

This was introduced by `tapable@2.3.1` (published 2026-03-23).

## Steps to reproduce

```bash
pnpm install
pnpm serve
# Open browser console at http://localhost:4200 — you'll see the error
```

## Workaround

Pin `tapable` to `2.3.0`:

```json
{
  "pnpm": {
    "overrides": {
      "tapable": "2.3.0"
    }
  }
}
```

## Root cause

`HotModuleReplacementPlugin` taps `parser.hooks.evaluateIdentifier.for("module.hot")` with `before: "NodeStuffPlugin"` ([source](https://github.com/webpack/webpack/blob/main/lib/HotModuleReplacementPlugin.js#L256)). This ensures `module.hot` evaluates as truthy so webpack keeps the `if (module.hot)` branch and dead-code-eliminates the `else { throw }` branch in `webpack/hot/dev-server.js`.

However, `NodeStuffPlugin` never taps that specific hook, so the `before` reference is invalid.

- **tapable 2.3.0**: invalid `before` name → tap inserted at position 0 → runs first → `module.hot` is truthy → works
- **tapable 2.3.1**: [PR #198](https://github.com/webpack/tapable/pull/198) deletes invalid `before` names → tap goes to natural position → `module.hot` evaluates as falsy for the styles entry → throws

## Suggested fix

In `webpack/lib/HotModuleReplacementPlugin.js`, replace:

```js
before: "NodeStuffPlugin"
```

with:

```js
stage: -10
```

This ensures the HMR `evaluateIdentifier` tap always runs first, without relying on an invalid `before` reference.
