/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_RELAYS?: string;
  readonly VITE_POW_BITS?: string;
  readonly VITE_POW_NEW_AUTHOR_BITS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface Window {
  nostr?: import("nostr-tools/nip07").WindowNostr;
}
