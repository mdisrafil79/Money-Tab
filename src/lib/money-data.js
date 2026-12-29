export const moneyDataCollections = {
  transactions: "money_transactions",
  transfers: "money_transfers",
  loans: "money_loans",
  deposits: "money_deposits",
  accounts: "money_accounts",
  incomeCategories: "money_income_categories",
  expenseCategories: "money_expense_categories",
};

export const moneyDataFields = {
  transactions: [
    "id", "type", "date", "amount", "categoryId", "accountId",
    "notes", "description", "picture", "bookmarked",
  ],
  transfers: [
    "id", "fromAccountId", "toAccountId", "amount", "date", "notes",
  ],
  loans: [
    "id", "type", "personName", "amount", "accountId", "date",
    "returnDate", "notes", "repaid",
  ],
  deposits: ["id", "name", "amount", "accountId", "date", "notes"],
  accounts: ["id", "name", "type", "icon", "openingBalance"],
  incomeCategories: ["id", "name", "type", "icon", "color"],
  expenseCategories: ["id", "name", "type", "icon", "color"],
};

function validRows(rows, isValidRow) {
  if (!Array.isArray(rows)) return false;
  const ids = new Set();
  return rows.every((row) => {
    if (!isValidRow(row) || ids.has(row.id)) return false;
    ids.add(row.id);
    return true;
  });
}

export function isValidMoneyData(data) {
  const isRecord = (value) =>
    value && typeof value === "object" && !Array.isArray(value);
  const hasId = (row) =>
    isRecord(row) && typeof row.id === "string" && row.id.length > 0;
  const hasDate = (row) =>
    typeof row.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(row.date);
  const hasText = (row, key) =>
    typeof row[key] === "string" && row[key].trim().length > 0;
  const hasPositiveAmount = (row) =>
    Number.isFinite(Number(row.amount)) && Number(row.amount) > 0;
  const optionalString = (row, key) =>
    row[key] === undefined || typeof row[key] === "string";
  const validCategory = (row) =>
    hasId(row) &&
    (row.type === "income" || row.type === "expense") &&
    hasText(row, "icon") &&
    hasText(row, "color") &&
    optionalString(row, "name");

  return (
    isRecord(data) &&
    validRows(
      data.transactions,
      (row) =>
        hasId(row) &&
        (row.type === "income" || row.type === "expense") &&
        hasPositiveAmount(row) &&
        hasText(row, "categoryId") &&
        hasText(row, "accountId") &&
        hasDate(row) &&
        optionalString(row, "notes") &&
        optionalString(row, "description") &&
        (row.picture === undefined || row.picture === null || typeof row.picture === "string") &&
        (row.bookmarked === undefined || typeof row.bookmarked === "boolean")
    ) &&
    validRows(
      data.transfers,
      (row) =>
        hasId(row) &&
        hasPositiveAmount(row) &&
        hasText(row, "fromAccountId") &&
        hasText(row, "toAccountId") &&
        row.fromAccountId !== row.toAccountId &&
        hasDate(row) &&
        optionalString(row, "notes")
    ) &&
    validRows(
      data.loans,
      (row) =>
        hasId(row) &&
        (row.type === "given" || row.type === "taken") &&
        hasText(row, "personName") &&
        hasPositiveAmount(row) &&
        Number.isFinite(Number(row.repaid || 0)) &&
        Number(row.repaid || 0) >= 0 &&
        Number(row.repaid || 0) <= Number(row.amount) &&
        hasText(row, "accountId") &&
        hasDate(row) &&
        typeof row.returnDate === "string" &&
        optionalString(row, "notes")
    ) &&
    validRows(
      data.deposits ?? [],
      (row) =>
        hasId(row) &&
        hasText(row, "name") &&
        hasPositiveAmount(row) &&
        hasText(row, "accountId") &&
        hasDate(row) &&
        optionalString(row, "notes")
    ) &&
    validRows(
      data.accounts,
      (row) =>
        hasId(row) &&
        hasText(row, "name") &&
        hasText(row, "type") &&
        hasText(row, "icon") &&
        Number.isFinite(Number(row.openingBalance))
    ) &&
    validRows(
      data.incomeCategories,
      (row) => validCategory(row) && row.type === "income"
    ) &&
    validRows(
      data.expenseCategories,
      (row) => validCategory(row) && row.type === "expense"
    )
  );
}
