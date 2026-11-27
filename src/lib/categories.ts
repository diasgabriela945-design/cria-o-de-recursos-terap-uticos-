import type { CategoryKind, ExpenseType } from "./types";

/** Categorias criadas automaticamente no primeiro acesso (todas editáveis depois). */
const FIXED = new Set(["Moradia", "Contas", "Assinaturas", "Educação"]);

const BASE: { name: string; kind: CategoryKind; icon: string; color: string }[] = [
  { name: "Moradia", kind: "expense", icon: "🏠", color: "#8b5cf6" },
  { name: "Alimentação", kind: "expense", icon: "🍽️", color: "#f97316" },
  { name: "Mercado", kind: "expense", icon: "🛒", color: "#eab308" },
  { name: "Transporte", kind: "expense", icon: "🚗", color: "#0ea5e9" },
  { name: "Saúde", kind: "expense", icon: "🩺", color: "#10b981" },
  { name: "Lazer", kind: "expense", icon: "🎉", color: "#ec4899" },
  { name: "Trabalho", kind: "expense", icon: "💼", color: "#64748b" },
  { name: "Beleza", kind: "expense", icon: "💅", color: "#d946ef" },
  { name: "Contas", kind: "expense", icon: "🧾", color: "#ef4444" },
  { name: "Educação", kind: "expense", icon: "📚", color: "#3b82f6" },
  { name: "Compras", kind: "expense", icon: "🛍️", color: "#f43f5e" },
  { name: "Assinaturas", kind: "expense", icon: "📺", color: "#6366f1" },
  { name: "Tarifas e juros", kind: "expense", icon: "🏦", color: "#78716c" },
  { name: "Outros", kind: "expense", icon: "📦", color: "#a8a29e" },
  { name: "Salário", kind: "income", icon: "💰", color: "#16a34a" },
  { name: "Trabalho extra", kind: "income", icon: "✨", color: "#22c55e" },
  { name: "Reembolso", kind: "income", icon: "↩️", color: "#14b8a6" },
  { name: "Outras receitas", kind: "income", icon: "➕", color: "#84cc16" },
];

/** As categorias padrão, já marcadas como fixas ou variáveis. */
export const DEFAULT_CATEGORIES: { name: string; kind: CategoryKind; icon: string; color: string; expense_type: ExpenseType }[] =
  BASE.map((c) => ({ ...c, expense_type: FIXED.has(c.name) ? "fixed" : "variable" }));
