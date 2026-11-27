/** Tipos de investimento sugeridos (pode escolher "Outro"). */
export const INVESTMENT_TYPES = [
  { value: "caixinha", label: "Caixinha / conta remunerada", icon: "🐷" },
  { value: "cdb", label: "CDB / LCI / LCA", icon: "🏦" },
  { value: "tesouro", label: "Tesouro Direto", icon: "🇧🇷" },
  { value: "poupanca", label: "Poupança", icon: "💰" },
  { value: "acoes", label: "Ações / FIIs", icon: "📈" },
  { value: "cripto", label: "Cripto", icon: "🪙" },
  { value: "previdencia", label: "Previdência", icon: "🧓" },
  { value: "outro", label: "Outro", icon: "💼" },
] as const;

export function investmentType(value: string) {
  return INVESTMENT_TYPES.find((t) => t.value === value) ?? INVESTMENT_TYPES[INVESTMENT_TYPES.length - 1];
}
