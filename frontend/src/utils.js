export const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

export const statusClass = {
  pending: "warning text-dark",
  confirmed: "primary",
  completed: "success",
  cancelled: "secondary",
  paid: "success",
  unpaid: "danger",
};

export const CATEGORIES = ["hair", "skin", "nails", "makeup", "spa", "bridal"];

export const CATEGORY_ICON = { hair: "💇", skin: "🧖", nails: "💅", makeup: "💄", spa: "🧴", bridal: "👰" };

export function todayStr() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

// 09:00 ... 19:30 every 30 minutes
export const TIME_SLOTS = Array.from({ length: 22 }, (_, i) => {
  const mins = 9 * 60 + i * 30;
  return `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
});
