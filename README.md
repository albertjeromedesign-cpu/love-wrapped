# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

## Monthsary development preview

The Monthsary DEV preview button is enabled only when `VITE_ENABLE_DEV_PREVIEW` is exactly `true`. Local development sets this in `.env.development`. Missing values and all other values disable the button and its date-unlock bypass; the official event countdown and unlock date are unchanged.

Configure this variable in Vercel under **Project Settings → Environment Variables**:

| Environment | Value |
| --- | --- |
| Development | `true` |
| Preview | `true` |
| Production | `false` |

These are public client-side values, not secrets. Vite replaces the flag at build time, so production builds with the variable set to `false` (or omitted) exclude the preview button and its bypass code. Redeploy after changing Vercel environment variables.
