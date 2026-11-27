/**
 * Aprendizado de categorias: quando você corrige a categoria de um lançamento,
 * o app guarda a regra "estabelecimento -> categoria" e já aplica nos outros
 * lançamentos do mesmo estabelecimento que estão sem categoria.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { merchantKey } from "./classify";

export async function learnCategory(supabase: SupabaseClient, description: string, categoryId: string): Promise<number> {
  const pattern = merchantKey(description);
  if (pattern.length < 3) return 0; // descrição genérica demais para virar regra

  await supabase.from("category_rules").delete().eq("pattern", pattern);
  await supabase.from("category_rules").insert({ pattern, category_id: categoryId });

  // Aplica aos lançamentos sem categoria do mesmo estabelecimento (exceto pagamentos).
  const { data } = await supabase
    .from("transactions").select("id, description").is("category_id", null).neq("kind", "payment").limit(5000);
  const ids = (data ?? []).filter((t) => merchantKey(t.description) === pattern).map((t) => t.id);
  if (ids.length) await supabase.from("transactions").update({ category_id: categoryId }).in("id", ids);
  return ids.length;
}
