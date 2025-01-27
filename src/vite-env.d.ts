interface ImportMetaEnv {
  readonly VITE_API_ROTEIRO_BACKEND: string;
  readonly VITE_ENVIRONMENT: string;
  readonly VITE_SECURITY_KEYCLOAK_URL: string;
  readonly VITE_SECURITY_KEYCLOAK_REALM: string;
  readonly VITE_SECURITY_KEYCLOAK_CLIENT: string;
  readonly VITE_SECURITY_KEYCLOAK_REDIRECT_URI: string;
  readonly VITE_PLD_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
