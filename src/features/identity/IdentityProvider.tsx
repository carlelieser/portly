import { useState, type ReactNode } from "react";

import { IdentityContext } from "./identity-context";
import { IdentityService } from "./identity-service";
import { IndexedDbKeyStore, LocalSigner } from "./local-signer";

interface IdentityProviderProps {
  service?: IdentityService;
  children: ReactNode;
}

export function IdentityProvider({ service, children }: IdentityProviderProps) {
  const [identityService] = useState(
    () =>
      service ?? new IdentityService(new LocalSigner(new IndexedDbKeyStore())),
  );
  return (
    <IdentityContext.Provider value={identityService}>
      {children}
    </IdentityContext.Provider>
  );
}
