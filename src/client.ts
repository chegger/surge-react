import type { AnswerResponse, SearchResponse } from "./types.js";

export const DEFAULT_ENDPOINT = "https://api.surge-search.com";

export interface SurgeClientOptions {
  /** Publishable API key (pk_…). */
  apiKey: string;
  /** Override the API base URL. Defaults to https://api.surge-search.com */
  endpoint?: string;
}

export class SurgeClient {
  readonly endpoint: string;
  readonly apiKey: string;

  constructor(options: SurgeClientOptions) {
    this.apiKey = options.apiKey;
    this.endpoint = options.endpoint ?? DEFAULT_ENDPOINT;
  }

  async search(
    input: { query: string; projectId?: string; limit?: number },
    signal?: AbortSignal,
  ): Promise<SearchResponse> {
    return this.request<SearchResponse>("/v1/search", input, signal);
  }

  async answer(
    input: { question: string; projectId?: string },
    signal?: AbortSignal,
  ): Promise<AnswerResponse> {
    return this.request<AnswerResponse>("/v1/answer", input, signal);
  }

  private async request<T>(path: string, body: unknown, signal?: AbortSignal): Promise<T> {
    const res = await fetch(`${this.endpoint}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-surge-api-key": this.apiKey,
      },
      body: JSON.stringify(body),
      signal,
    });

    let payload: { data?: T; errors?: Array<{ title: string }> };
    try {
      payload = await res.json() as typeof payload;
    } catch {
      throw new Error(`Surge: ${res.status} ${res.statusText}`);
    }

    if (!res.ok) {
      throw new Error(payload.errors?.[0]?.title ?? `Surge: ${res.status} ${res.statusText}`);
    }
    return payload.data as T;
  }
}
