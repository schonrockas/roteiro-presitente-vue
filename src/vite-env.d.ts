interface ImportMetaEnv {
    readonly VITE_API_ROTEIRO_BACKEND: string;
    readonly VITE_ENVIRONMENT : string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv
}