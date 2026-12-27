function dateDaysAgo(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

export const dummyTransactions = [
  { id: "t1", type: "income", amount: 45000, categoryId: "salary", accountId: "bank", date: dateDaysAgo(10), notes: "December Salary", description: "Monthly salary from office", picture: null, bookmarked: true },
  { id: "t2", type: "income", amount: 5000, categoryId: "bonus", accountId: "bkash", date: dateDaysAgo(6), notes: "Performance Bonus", description: "", picture: null, bookmarked: false },
  { id: "t3", type: "income", amount: 2000, categoryId: "allowance", accountId: "cash", date: dateDaysAgo(3), notes: "Allowance", description: "", picture: null, bookmarked: false },
  { id: "t4", type: "expense", amount: 8500, categoryId: "household", accountId: "cash", date: dateDaysAgo(8), notes: "Monthly Bazar", description: "Rice, oil, vegetables and fish", picture: null, bookmarked: true },
  { id: "t5", type: "expense", amount: 1200, categoryId: "transport", accountId: "bkash", date: dateDaysAgo(5), notes: "Bus and Rickshaw", description: "", picture: null, bookmarked: false },
  { id: "t6", type: "expense", amount: 2500, categoryId: "health", accountId: "cash", date: dateDaysAgo(4), notes: "Medicine", description: "Pharmacy bill", picture: null, bookmarked: false },
  { id: "t7", type: "expense", amount: 3000, categoryId: "education", accountId: "nagad", date: dateDaysAgo(2), notes: "Course Fee", description: "Online course payment", picture: null, bookmarked: false },
  { id: "t8", type: "expense", amount: 1800, categoryId: "socialLife", accountId: "bkash", date: dateDaysAgo(1), notes: "Dinner with Friends", description: "", picture: null, bookmarked: false },
  { id: "t9", type: "expense", amount: 2200, categoryId: "apparel", accountId: "cash", date: dateDaysAgo(0), notes: "Shirt", description: "", picture: null, bookmarked: false },
  { id: "t10", type: "expense", amount: 600, categoryId: "household", accountId: "cash", date: dateDaysAgo(0), notes: "Vegetables", description: "Daily bazar", picture: null, bookmarked: false },
];

export const dummyTransfers = [
  { id: "tr1", fromAccountId: "bank", toAccountId: "bkash", amount: 5000, date: dateDaysAgo(7), notes: "Cash out for daily use" },
];

export const dummyLoans = [
  { id: "l1", type: "given", personName: "Rahim", amount: 10000, repaid: 4000, accountId: "bkash", date: dateDaysAgo(15), returnDate: dateDaysAgo(-10), notes: "For business" },
  { id: "l2", type: "taken", personName: "Karim", amount: 5000, repaid: 5000, accountId: "cash", date: dateDaysAgo(20), returnDate: dateDaysAgo(2), notes: "" },
];