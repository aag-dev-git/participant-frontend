/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SURVEY_ADMIN_BACKEND_URL: string;
  readonly VITE_PARTICIPANT_BACKEND_URL: string;
  readonly VITE_SURVEY_ADMIN_FRONTEND_URL: string;
  readonly VITE_TURNSTILE_ENABLED?: string;
  readonly VITE_TURNSTILE_SITE_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
