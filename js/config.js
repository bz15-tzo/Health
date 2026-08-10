// ============================================================
// HEALTH - Configuration
// ============================================================

window.CONFIG = {
  // Supabase (la clé anon est publique par conception, pas un secret)
  SUPABASE_URL: 'https://bqqcocslrjvlizzsukgv.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJxcWNvY3Nscmp2bGl6enN1a2d2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUzNTI3NTQsImV4cCI6MjEwMDkyODc1NH0.MzzZCCcPxaMx_n-FYal6BN1AUirNYQb4Psk9hCV-xaA',

  // IA (OpenAI) - configurable via l'interface
  AI: {
    DEFAULT_URL: 'https://api.openai.com/v1/chat/completions',
    DEFAULT_MODEL: 'gpt-4o-mini',
    // Proxy CORS nécessaire uniquement quand l'app est ouverte en file://
    CORS_PROXY: 'https://corsproxy.io/?',
  },

  // Limites
  PAGE_SIZE: 20,
};
