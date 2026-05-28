// Provider
export { SurgeProvider } from "./context.js";
export type { SurgeProviderProps } from "./context.js";

// Hooks
export { useSurgeSearch } from "./useSearch.js";
export type { UseSurgeSearchOptions, UseSurgeSearchResult } from "./useSearch.js";

export { useSurgeAnswer } from "./useAnswer.js";
export type { UseSurgeAnswerOptions, UseSurgeAnswerResult } from "./useAnswer.js";

export { useSurgeClient } from "./context.js";

// Client (for direct API access)
export { SurgeClient } from "./client.js";
export type { SurgeClientOptions } from "./client.js";

// Types
export type { SearchResultItem, SearchResponse, AnswerSource, AnswerResponse } from "./types.js";
