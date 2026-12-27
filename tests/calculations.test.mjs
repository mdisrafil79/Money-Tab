import test from "node:test";
import assert from "node:assert/strict";
import {
  canRepayLoan,
  getAccountBalance,
  getMonthlySummary,
  getStatus,
} from "../src/lib/calculations.js";

test("monthly summary includes only transactions from the selected month", () => {
  const transactions = [
    { type: "income", amount: 50000, date: "2025-03-02" },
    { type: "expense", amount: 12000, date: "2025-03-12" },
    { type: "income", amount: 9000, date: "2025-02-20" },
  ];

  assert.deepEqual(getMonthlySummary(transactions, "2025-03"), {
    income: 50000,
    expense: 12000,
    savings: 38000,
  });
});

test("account balance includes transfers and remaining loan impact", () => {
  const account = { id: "cash", openingBalance: 1000 };
  const transactions = [{ accountId: "cash", type: "expense", amount: 100 }];
  const transfers = [{ fromAccountId: "cash", toAccountId: "bank", amount: 200 }];
  const loans = [
    { accountId: "cash", type: "taken", amount: 500, repaid: 100 },
    { accountId: "cash", type: "given", amount: 300, repaid: 50 },
  ];

  assert.equal(getAccountBalance(account, transactions, transfers, loans), 850);
});

test("repayment must be positive, finite, and no greater than the balance", () => {
  const loan = { amount: 100, repaid: 40 };

  assert.equal(canRepayLoan(loan, 60), true);
  assert.equal(canRepayLoan(loan, 60.01), false);
  assert.equal(canRepayLoan(loan, 0), false);
  assert.equal(canRepayLoan(loan, Number.NaN), false);
});

test("repayment accepts an exact decimal balance despite floating-point rounding", () => {
  assert.equal(canRepayLoan({ amount: 0.3, repaid: 0.1 }, 0.2), true);
  assert.equal(canRepayLoan({ amount: 0.3, repaid: 0.1 }, 0.21), false);
});

test("status shows overspending when expenses exceed income", () => {
  const status = getStatus(
    [
      { type: "income", amount: 100, date: "2025-03-01" },
      { type: "expense", amount: 120, date: "2025-03-02" },
    ],
    "2025-03"
  );

  assert.equal(status.isOverspent, true);
  assert.equal(status.savings, -20);
});
