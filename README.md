# @surge-search/react

React provider and hooks for [Surge](https://surge-search.com) AI search. Headless, TypeScript-first — bring your own UI.

```bash
npm install @surge-search/react
```

## Quick start

Wrap your app (or just the section that needs search) with `SurgeProvider`, then use the hooks anywhere inside it.

```tsx
import { SurgeProvider, useSurgeSearch } from "@surge-search/react";

function App() {
  return (
    <SurgeProvider apiKey="pk_live_…">
      <SearchBar />
    </SurgeProvider>
  );
}

function SearchBar() {
  const { query, setQuery, results, loading } = useSurgeSearch();

  return (
    <div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search…"
      />
      {loading && <p>Searching…</p>}
      {results.map((r) => (
        <a key={r.url} href={r.url}>
          <strong>{r.title}</strong>
          <p>{r.text}</p>
        </a>
      ))}
    </div>
  );
}
```

## Hooks

### `useSurgeSearch(options?)`

Reactive, debounced semantic search. Updates as the user types.

```tsx
const {
  query,      // current query string
  setQuery,   // update query → triggers debounced search
  results,    // SearchResultItem[]
  loading,    // boolean
  error,      // Error | null
  reset,      // clear results
} = useSurgeSearch({
  projectId?: string,     // override provider default
  limit?: number,         // max results (default: 8)
  debounceMs?: number,    // debounce delay (default: 250)
  minQueryLength?: number // min chars to trigger (default: 2)
});
```

### `useSurgeAnswer(options?)`

AI-generated answers with cited sources. Use for FAQ, docs, or conversational search.

```tsx
const {
  question,     // current question string
  setQuestion,  // update question → triggers debounced answer request
  answer,       // string | null — AI-generated answer
  sources,      // AnswerSource[] — cited documents
  loading,      // boolean
  error,        // Error | null
  ask,          // (question: string) => void — imperative trigger, no debounce
  reset,        // clear answer and sources
} = useSurgeAnswer({
  projectId?: string,
  debounceMs?: number,    // default: 400
  minQueryLength?: number // default: 10
});
```

### `useSurgeClient()`

Access the underlying `SurgeClient` directly for custom requests.

```tsx
const client = useSurgeClient();
const results = await client.search({ query: "how do I…" });
```

## Provider props

```tsx
<SurgeProvider
  apiKey="pk_live_…"       // required — get yours at surge-search.com
  projectId="my-project"   // optional — scoped to all hooks inside
  endpoint="https://…"     // optional — override API base URL
>
  {children}
</SurgeProvider>
```

## Example: AI answer box

```tsx
function AskBox() {
  const { answer, sources, loading, ask } = useSurgeAnswer();
  const [input, setInput] = React.useState("");

  return (
    <div>
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Ask a question…"
      />
      <button onClick={() => ask(input)}>Ask</button>

      {loading && <p>Thinking…</p>}
      {answer && <p>{answer}</p>}
      {sources.map((s) => (
        <a key={s.url} href={s.url}>{s.title}</a>
      ))}
    </div>
  );
}
```

## Direct API client

```ts
import { SurgeClient } from "@surge-search/react";

const client = new SurgeClient({ apiKey: "pk_live_…" });
const { items } = await client.search({ query: "pricing" });
const { answer } = await client.answer({ question: "How do I cancel?" });
```

## License

MIT
