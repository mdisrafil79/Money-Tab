"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { useMoney } from "@/context/MoneyContext";
import { getLoanRemaining, getLoanStatus } from "@/lib/calculations";
import { formatMoney, formatDate } from "@/lib/format";
import Modal from "@/components/ui/Modal";
import { showToast } from "@/components/ui/Toast";
import { useRequireAuth } from "@/lib/useRequireAuth";

export default function LoansPage() {
  const { t, language } = useLanguage();
  const { loans, accounts, repayLoan, updateLoan, deleteLoan } = useMoney();
  const { requireSignIn } = useRequireAuth();
  const router = useRouter();
  const [tab, setTab] = useState("given");
  const [editingLoanId, setEditingLoanId] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [repaymentErrors, setRepaymentErrors] = useState({});
  const list = loans.filter((l) => l.type === tab);

  function startEditing(loan) {
    if (!requireSignIn()) return;
    setEditingLoanId(loan.id);
    setEditForm({
      type: loan.type,
      personName: loan.personName,
      amount: String(loan.amount),
      accountId: loan.accountId,
      date: loan.date,
      returnDate: loan.returnDate,
      notes: loan.notes || "",
      repaid: Number(loan.repaid || 0),
    });
  }

  function saveLoan(event) {
    event.preventDefault();
    if (!requireSignIn()) return;
    if (Number(editForm.amount) < editForm.repaid) return;
    updateLoan(editingLoanId, {
      ...editForm,
      amount: Number(editForm.amount),
    });
    setEditingLoanId(null);
    setEditForm(null);
  }

  function removeLoan(loan) {
    if (!requireSignIn()) return;
    deleteLoan(loan.id);
    showToast(t.loanDeleted);
  }

  return (
    <div className="flex flex-col gap-4 max-w-270 mx-auto">
      <div className="rounded-[14px] border border-[#f1e1a8] bg-[#fff9e8] px-4 py-3 text-xs text-[#806f3e]">
        🤝 {t.loansSeparateNote}
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        {["taken", "given"].map((type) => {
          const total = loans.filter((l) => l.type === type).reduce((sum, l) => sum + getLoanRemaining(l), 0);
          return (
            <div key={type} className="bg-white rounded-[14px] border border-[#e8edea] px-5 py-4">
              <p className={`text-[11px] font-bold ${type === "taken" ? "text-[#c06a62]" : "text-[#56877d]"}`}>
                {type === "taken" ? t.loanTakenSummary : t.loanGivenSummary}
              </p>
              <p className="text-xl font-bold mt-1">{formatMoney(total)}</p>
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-between">
        <div className="flex bg-[#eef2ef] rounded-full p-1">
        {["given", "taken"].map((type) => (
          <button key={type} onClick={() => setTab(type)}
            className={`px-4 py-2 rounded-full text-xs font-bold ${tab === type ? "bg-white text-[#123f43] shadow-sm" : "text-gray-500"}`}>
            {type === "given" ? t.loanGiven : t.loanTaken}
          </button>
        ))}
        </div>
        <button onClick={() => router.push("/add?tab=loan")} className="bg-[#123f43] text-white text-xs font-bold px-4 py-2.5 rounded-lg">+ {t.addLoan}</button>
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        {list.map((loan) => {
          const remaining = getLoanRemaining(loan);
          const percent = loan.amount > 0 ? Math.round((Number(loan.repaid || 0) / Number(loan.amount)) * 100) : 0;
          return (
            <div key={loan.id} className="bg-white rounded-[14px] p-5 border border-[#e8edea]">
              <div className="flex justify-between">
                <div>
                  <p className="font-bold text-sm">🤝 {loan.personName}</p>
                  <p className="text-[10px] text-[#9aa79f] mt-1">{loan.type === "taken" ? t.loanTaken : t.loanGiven} · {formatDate(loan.date, language)}</p>
                </div>
                <span className={`h-fit text-[10px] font-bold px-2.5 py-1 rounded-full ${getLoanStatus(loan) === "paid" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>{getLoanStatus(loan) === "paid" ? t.paid : t.due}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-5">
                <div className="bg-[#f7f9f8] rounded-lg p-3"><p className="text-[9px] text-[#9aa79f]">{t.amount}</p><p className="text-xs font-bold mt-1">{formatMoney(loan.amount)}</p></div>
                <div className="bg-[#f7f9f8] rounded-lg p-3"><p className="text-[9px] text-[#9aa79f]">{t.repaid}</p><p className="text-xs font-bold mt-1">{formatMoney(loan.repaid)}</p></div>
                <div className="bg-[#f7f9f8] rounded-lg p-3"><p className="text-[9px] text-[#9aa79f]">{t.remainingDue}</p><p className="text-xs font-bold mt-1">{formatMoney(remaining)}</p></div>
              </div>
              <p className="text-[10px] text-[#9aa79f] mt-3">{t.returnDate}: {formatDate(loan.returnDate, language)} <span className="float-right">{percent}%</span></p>
              <div className="h-2 bg-[#edf1ef] rounded-full mt-2 overflow-hidden"><div className="h-full bg-[#18a77a] rounded-full" style={{ width: `${percent}%` }} /></div>
              {remaining > 0 && (
                <form
                  className="mt-4"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (!requireSignIn()) return;
                    const form = event.currentTarget;
                    const amount = form.elements.repayment.value;
                    if (!repayLoan(loan.id, amount)) {
                      setRepaymentErrors((errors) => ({
                        ...errors,
                        [loan.id]: t.invalidRepayment,
                      }));
                      return;
                    }
                    setRepaymentErrors((errors) => ({
                      ...errors,
                      [loan.id]: "",
                    }));
                    form.reset();
                  }}
                >
                  <div className="flex gap-2">
                    <input
                      name="repayment"
                      type="number"
                      min="0.01"
                      max={remaining}
                      step="0.01"
                      required
                      placeholder={t.repaymentAmount}
                      className="flex-1 min-w-0 bg-[#f7f9f8] border border-[#e8edea] rounded-lg px-3 py-2.5 text-xs"
                      onChange={() =>
                        setRepaymentErrors((errors) => ({
                          ...errors,
                          [loan.id]: "",
                        }))
                      }
                    />
                    <button
                      type="submit"
                      className="bg-[#123f43] text-white text-xs font-bold px-4 rounded-lg"
                    >
                      {t.recordRepayment}
                    </button>
                  </div>
                  {repaymentErrors[loan.id] && (
                    <p className="mt-1 text-xs text-red-600">
                      {repaymentErrors[loan.id]}
                    </p>
                  )}
                </form>
              )}
              <div className="flex justify-end gap-3 mt-4 border-t border-[#f1f4f2] pt-3">
                <button
                  type="button"
                  onClick={() => startEditing(loan)}
                  className="text-xs font-semibold text-[#52756a] hover:text-[#123f43]"
                >
                  {t.edit}
                </button>
                <button
                  type="button"
                  onClick={() => removeLoan(loan)}
                  className="text-xs font-semibold text-red-500 hover:text-red-700"
                >
                  {t.delete}
                </button>
              </div>
            </div>
          );
        })}
      </div>
      {list.length === 0 && <p className="text-center text-gray-400 py-10">{t.noTransactions}</p>}
      <Modal
        open={editingLoanId !== null}
        onClose={() => {
          setEditingLoanId(null);
          setEditForm(null);
        }}
        ariaLabel={t.editLoan}
      >
        {editForm && (
          <form onSubmit={saveLoan} className="flex flex-col gap-3">
            <h2 className="text-lg font-bold">{t.editLoan}</h2>
            <label className="text-xs font-bold text-gray-500">{t.type}</label>
            <select
              value={editForm.type}
              onChange={(event) =>
                setEditForm({ ...editForm, type: event.target.value })
              }
              className="w-full bg-white border border-[#e3eae4] rounded-xl px-4 py-3 text-sm"
            >
              <option value="given">{t.loanGiven}</option>
              <option value="taken">{t.loanTaken}</option>
            </select>
            <label className="text-xs font-bold text-gray-500">{t.personName}</label>
            <input
              required
              value={editForm.personName}
              onChange={(event) =>
                setEditForm({ ...editForm, personName: event.target.value })
              }
              className="w-full bg-white border border-[#e3eae4] rounded-xl px-4 py-3 text-sm"
            />
            <label className="text-xs font-bold text-gray-500">{t.amount}</label>
            <input
              required
              type="number"
              min={editForm.repaid || 1}
              value={editForm.amount}
              onChange={(event) =>
                setEditForm({ ...editForm, amount: event.target.value })
              }
              className="w-full bg-white border border-[#e3eae4] rounded-xl px-4 py-3 text-sm"
            />
            <p className="text-[11px] text-gray-500">
              {t.repaid}: {formatMoney(editForm.repaid)} ({t.repaymentHistoryPreserved})
            </p>
            <label className="text-xs font-bold text-gray-500">{t.accountType}</label>
            <select
              value={editForm.accountId}
              onChange={(event) =>
                setEditForm({ ...editForm, accountId: event.target.value })
              }
              className="w-full bg-white border border-[#e3eae4] rounded-xl px-4 py-3 text-sm"
            >
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.icon} {account.name}
                </option>
              ))}
            </select>
            <label className="text-xs font-bold text-gray-500">{t.date}</label>
            <input
              required
              type="date"
              value={editForm.date}
              onChange={(event) =>
                setEditForm({ ...editForm, date: event.target.value })
              }
              className="w-full bg-white border border-[#e3eae4] rounded-xl px-4 py-3 text-sm"
            />
            <label className="text-xs font-bold text-gray-500">{t.returnDate}</label>
            <input
              required
              type="date"
              min={editForm.date}
              value={editForm.returnDate}
              onChange={(event) =>
                setEditForm({ ...editForm, returnDate: event.target.value })
              }
              className="w-full bg-white border border-[#e3eae4] rounded-xl px-4 py-3 text-sm"
            />
            <label className="text-xs font-bold text-gray-500">{t.notes}</label>
            <textarea
              rows={2}
              value={editForm.notes}
              onChange={(event) =>
                setEditForm({ ...editForm, notes: event.target.value })
              }
              className="w-full bg-white border border-[#e3eae4] rounded-xl px-4 py-3 text-sm"
            />
            <div className="flex justify-end gap-2 mt-2">
              <button
                type="button"
                onClick={() => {
                  setEditingLoanId(null);
                  setEditForm(null);
                }}
                className="px-4 py-2.5 rounded-lg text-sm text-gray-600"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-lg bg-[#123f43] text-white text-sm font-bold"
              >
                {t.save}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}