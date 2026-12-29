import test from "node:test";
import assert from "node:assert/strict";
import { isValidMoneyData } from "../src/lib/money-data.js";

const validData = {
  transactions: [
    {
      id: "transaction-1",
      type: "income",
      amount: 20000,
      categoryId: "salary",
      accountId: "cash",
      date: "2026-12-29",
    },
  ],
  transfers: [],
  loans: [],
  deposits: [
    {
      id: "deposit-1",
      name: "Savings",
      amount: 10000,
      accountId: "cash",
      date: "2026-12-29",
    },
  ],
  accounts: [
    { id: "cash", name: "Cash", type: "cash", icon: "💵", openingBalance: 0 },
  ],
  incomeCategories: [
    { id: "salary", type: "income", icon: "💼", color: "#16a34a" },
  ],
  expenseCategories: [
    { id: "household", type: "expense", icon: "🏠", color: "#ea580c" },
  ],
};

test("validates records for the MongoDB money-data API", () => {
  assert.equal(isValidMoneyData(validData), true);
});

test("accepts legacy backups without a deposits array", () => {
  const { deposits, ...legacyData } = validData;
  assert.equal(isValidMoneyData(legacyData), true);
});

test("rejects duplicate IDs and deposits without an account", () => {
  const duplicateIds = {
    ...validData,
    transactions: [...validData.transactions, ...validData.transactions],
  };
  const invalidDeposit = {
    ...validData,
    deposits: [{ ...validData.deposits[0], accountId: "" }],
  };

  assert.equal(isValidMoneyData(duplicateIds), false);
  assert.equal(isValidMoneyData(invalidDeposit), false);
});
