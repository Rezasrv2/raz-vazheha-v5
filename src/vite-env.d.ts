/// <reference types="vite/client" />

interface EmbeddedOwnerCredential {
  version: 1;
  saltHex: string;
  hashHex: string;
  iterations: number;
}

declare const __EMBEDDED_OWNER_CRED__: EmbeddedOwnerCredential | null | undefined;
