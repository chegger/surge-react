import { createContext, useContext, useMemo, type ReactNode } from "react";

import { SurgeClient } from "./client.js";

export interface SurgeContextValue {
  client: SurgeClient;
  /** Default project ID — can be overridden per hook. */
  projectId?: string;
}

const SurgeContext = createContext<SurgeContextValue | null>(null);

export interface SurgeProviderProps {
  /** Publishable API key (pk_…). */
  apiKey: string;
  /** Override the API base URL. */
  endpoint?: string;
  /** Default project ID scoped to all hooks inside this provider. */
  projectId?: string;
  children: ReactNode;
}

export function SurgeProvider({ apiKey, endpoint, projectId, children }: SurgeProviderProps) {
  const client = useMemo(
    () => new SurgeClient({ apiKey, endpoint }),
    [apiKey, endpoint],
  );

  const value = useMemo<SurgeContextValue>(
    () => ({ client, projectId }),
    [client, projectId],
  );

  return <SurgeContext.Provider value={value}>{children}</SurgeContext.Provider>;
}

export function useSurgeContext(): SurgeContextValue {
  const ctx = useContext(SurgeContext);
  if (!ctx) {
    throw new Error(
      "useSurge* hooks must be used inside a <SurgeProvider>. " +
        "Wrap your component tree with <SurgeProvider apiKey=\"pk_…\" />.",
    );
  }
  return ctx;
}

/** Access the underlying SurgeClient directly. */
export function useSurgeClient(): SurgeClient {
  return useSurgeContext().client;
}
