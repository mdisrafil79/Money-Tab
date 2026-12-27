export const defaultIncomeCategories = [
  { id: "salary", type: "income", icon: "💼", color: "#16a34a" },
  { id: "allowance", type: "income", icon: "🎁", color: "#0891b2" },
  { id: "pettyCash", type: "income", icon: "🪙", color: "#ca8a04" },
  { id: "bonus", type: "income", icon: "🏆", color: "#9333ea" },
  { id: "other", type: "income", icon: "📌", color: "#64748b" },
];

export const defaultExpenseCategories = [
  { id: "household", type: "expense", icon: "🏠", color: "#ea580c" },
  { id: "health", type: "expense", icon: "🏥", color: "#dc2626" },
  { id: "education", type: "expense", icon: "📚", color: "#2563eb" },
  { id: "socialLife", type: "expense", icon: "👥", color: "#db2777" },
  { id: "apparel", type: "expense", icon: "👕", color: "#7c3aed" },
  { id: "transport", type: "expense", icon: "🚌", color: "#0d9488" },
];

export const defaultAccounts = [
  { id: "cash", name: "Cash", type: "cash", icon: "💵", openingBalance: 0 },
  { id: "bank", name: "Bank", type: "bank", icon: "🏦", openingBalance: 0 },
  { id: "bkash", name: "bKash", type: "mobile", icon: "📱", openingBalance: 0 },
  { id: "nagad", name: "Nagad", type: "mobile", icon: "📱", openingBalance: 0 },
];

// Category-র নাম দেখানোর জন্য
// ডিফল্ট Category হলে translations থেকে নাম নেবে
// ইউজারের বানানো Category হলে তার নিজের দেওয়া নামটাই দেখাবে
export function getCategoryName(category, t) {
  if (!category) return "";
  return t[category.id] || category.name || category.id;
}

export function findCategory(categories, id) {
  return categories.find((c) => c.id === id);
}