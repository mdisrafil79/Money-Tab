// 1500 -> ৳1,500 | -500 -> -৳500
export function formatMoney(amount) {
  const sign = amount < 0 ? "-" : "";
  const value = Math.abs(Number(amount) || 0);
  return `${sign}৳${value.toLocaleString("en-IN")}`;
}

// Income হলে +৳, Expense হলে -৳
export function formatSignedMoney(amount, type) {
  const value = Math.abs(Number(amount) || 0).toLocaleString("en-IN");
  if (type === "income") return `+৳${value}`;
  if (type === "expense") return `-৳${value}`;
  return `৳${value}`;
}

// "2026-12-27" -> "27 Dec 2026" / "২৭ ডিসেম্বর ২০২৬"
export function formatDate(dateString, language = "en") {
  if (!dateString) return "";
  const date = new Date(dateString + "T00:00:00");
  return date.toLocaleDateString(language === "bn" ? "bn-BD" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// আজকের তারিখ "2026-12-27" আকারে
export function todayString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

// "2026-12" আকারে এই মাস
export function currentMonthString() {
  return todayString().slice(0, 7);
}