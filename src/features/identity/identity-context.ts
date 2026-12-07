import { createContext, useContext, useEffect, useState } from "react";

import type { Identity, IdentityService } from "./identity-service";

export const IdentityContext = createContext<IdentityService | null>(null);

export function useIdentityService(): IdentityService {
  const service = useContext(IdentityContext);
  if (!service) {
    throw new Error(
      "useIdentityService: no IdentityProvider above this component",
    );
  }
  return service;
}

export type IdentityState =
  | { status: "loading" }
  | { status: "ready"; identity: Identity }
  | { status: "error"; message: string };

export function useIdentity(): IdentityState {
  const service = useIdentityService();
  const [state, setState] = useState<IdentityState>({ status: "loading" });
  useEffect(() => {
    let isCurrent = true;
    const load = () =>
      service.identity().then(
        (identity) => isCurrent && setState({ status: "ready", identity }),
        (error: unknown) =>
          isCurrent &&
          setState({
            status: "error",
            message: `Couldn't load your identity: ${String(error)}`,
          }),
      );
    void load();
    const unsubscribe = service.subscribe(() => void load());
    return () => {
      isCurrent = false;
      unsubscribe();
    };
  }, [service]);
  return state;
}
