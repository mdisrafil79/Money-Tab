// শুধু Income আর Expense গণনা হবে
// Transfer আর Loan এখানে আসবেই না, কারণ ওগুলো আলাদা ডাটা

export function getTotalIncome(transactions) {
  return transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);
}

export function getTotalExpense(transactions) {
  return transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);
}

// একটা নির্দিষ্ট মাসের হিসাব, month = "2026-12"
export function getMonthlySummary(transactions, month) {
  const list = transactions.filter((t) => t.date.startsWith(month));
  const income = getTotalIncome(list);
  const expense = getTotalExpense(list);
  return { income, expense, savings: income - expense };
}

// একটা নির্দিষ্ট দিনের হিসাব, date = "2026-12-27"
export function getDailySummary(transactions, date) {
  const list = transactions.filter((t) => t.date === date);
  const income = getTotalIncome(list);
  const expense = getTotalExpense(list);
  return { income, expense, savings: income - expense, transactions: list };
}

// Status: এই মাসে সঞ্চয় হচ্ছে নাকি বেশি খরচ হচ্ছে
export function getStatus(transactions, month) {
  const { income, expense, savings } = getMonthlySummary(transactions, month);
  const savingsRate = income > 0 ? Math.round((savings / income) * 100) : 0;
  return {
    income,
    expense,
    savings,
    savingsRate,
    isOverspent: expense > income,
  };
}

// প্রতিটা Account-এর বর্তমান ব্যালেন্স
// Transfer-এ এক Account থেকে কমবে, আরেকটায় বাড়বে
// Loan-এ Account থেকে টাকা যাবে/আসবে, কিন্তু Income/Expense হবে না
export function getAccountBalance(account, transactions, transfers, loans, deposits = []) {
  let balance = Number(account.openingBalance) || 0;

  transactions
    .filter((t) => t.accountId === account.id)
    .forEach((t) => {
      balance += t.type === "income" ? Number(t.amount) : -Number(t.amount);
    });

  transfers.forEach((tr) => {
    if (tr.fromAccountId === account.id) balance -= Number(tr.amount);
    if (tr.toAccountId === account.id) balance += Number(tr.amount);
  });

  loans
    .filter((l) => l.accountId === account.id)
    .forEach((l) => {
      // ধার নিলে টাকা Account-এ ঢুকবে, ধার দিলে বের হবে
      balance += l.type === "taken" ? Number(l.amount) : -Number(l.amount);
      // ফেরত দিলে/পেলে উল্টোটা হবে
      balance += l.type === "taken" ? -Number(l.repaid || 0) : Number(l.repaid || 0);
    });

  deposits
    .filter((d) => d.accountId === account.id)
    .forEach((d) => {
      balance -= Number(d.amount);
    });

  return balance;
}

export function getTotalBalance(accounts, transactions, transfers, loans, deposits = []) {
  return accounts.reduce(
    (sum, acc) => sum + getAccountBalance(acc, transactions, transfers, loans, deposits),
    0
  );
}

// Category অনুযায়ী খরচ, Status পেজের Chart-এর জন্য
export function getExpenseByCategory(transactions, month) {
  const result = {};
  transactions
    .filter((t) => t.type === "expense" && t.date.startsWith(month))
    .forEach((t) => {
      result[t.categoryId] = (result[t.categoryId] || 0) + Number(t.amount);
    });
  return Object.entries(result)
    .map(([categoryId, amount]) => ({ categoryId, amount }))
    .sort((a, b) => b.amount - a.amount);
}

// Loan-এর বাকি টাকা আর Status
export function getLoanRemaining(loan) {
  return Number(loan.amount) - Number(loan.repaid || 0);
}

export function canRepayLoan(loan, amount) {
  const repayment = Number(amount);
  const remaining = getLoanRemaining(loan);
  const epsilon =
    Number.EPSILON * Math.max(1, Math.abs(repayment), Math.abs(remaining));
  return (
    Number.isFinite(repayment) &&
    Number.isFinite(remaining) &&
    repayment > 0 &&
    repayment <= remaining + epsilon
  );
}

export function getLoanStatus(loan) {
  return getLoanRemaining(loan) <= 0 ? "paid" : "due";
}