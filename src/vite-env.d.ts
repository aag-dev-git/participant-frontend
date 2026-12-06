/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly SURVEY_ADMIN_BACKEND_URL: string;
  readonly PARTICIPANT_BACKEND_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
