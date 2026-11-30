/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_WISPR_FLOW_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
