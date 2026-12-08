/** Formats a price the way Juice Shop's UI shows it, e.g. 22.49 -> "22.49¤", 0.5 -> "0.50¤". */
export function formatPrice(price: number): string {
  return `${price.toFixed(2)}¤`;
}
