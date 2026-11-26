/**
 * Lê a configuração do Supabase das variáveis de ambiente (arquivo .env.local
 * no seu computador, ou painel da Vercel quando publicado).
 * NUNCA coloque chaves diretamente no código.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export function isSupabaseConfigured(): boolean {
  return SUPABASE_URL.startsWith("http") && SUPABASE_ANON_KEY.length > 20;
}
