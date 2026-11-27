/**
 * Traduz o erro de login do Supabase numa mensagem que ajuda a descobrir a causa.
 */
export function loginErrorMessage(error: { code?: string; status?: number }): string {
  if (error.code === "invalid_credentials") return "E-mail ou senha incorretos.";
  if (error.code === "email_not_confirmed")
    return "Este e-mail ainda não foi confirmado. No Supabase, recrie a usuária marcando “Auto Confirm User”.";
  if (error.status === 0 || error.code === undefined)
    return "Não foi possível conectar ao banco de dados. Confira o endereço e a chave no arquivo .env.local e reinicie o app (npm run dev).";
  return `Não foi possível entrar (código: ${error.code}).`;
}
