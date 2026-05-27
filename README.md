# @surge-search/react

[![npm](https://img.shields.io/npm/v/@surge-search/react)](https://www.npmjs.com/package/@surge-search/react)
[![license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

> Add an AI search bar to your website in minutes.

The official React SDK for [Surge Search](https://github.com/chegger/surge). Drop in one component, point it at your site, and your users get instant AI-powered search.

---

## Install

```bash
npm install @surge-search/react
# or
pnpm add @surge-search/react
```

## Usage

```tsx
import { SurgeSearch } from '@surge-search/react'

export default function App() {
  return (
    <SurgeSearch apiKey="your-api-key" />
  )
}
```

## Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `apiKey` | `string` | ✅ | Your Surge API key |
| `placeholder` | `string` | | Search input placeholder text |
| `theme` | `'light' \| 'dark'` | | Color scheme (default: `light`) |
| `onSelect` | `(result) => void` | | Callback when user selects a result |

## Customization

Style via CSS variables:

```css
:root {
  --surge-primary: #6366f1;
  --surge-radius: 8px;
  --surge-font: inherit;
}
```

---

## License

MIT
