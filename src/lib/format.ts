// 1990 -> "1.990 RSD"
export function formatCena(iznos: number) {
  return `${new Intl.NumberFormat("sr-Latn-RS").format(iznos)} RSD`;
}
