export function generateOrderCode() {
  const now = new Date();
  const yyyy = now.getFullYear().toString().slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const random = Math.random().toString().slice(2, 8).toUpperCase();
  return `ORD${yyyy}${mm}${dd}-${random}`;
}



