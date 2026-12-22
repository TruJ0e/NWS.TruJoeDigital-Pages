// Browser-independent transaction calculations for the three balance-mutating
// sites in the coordinators (main-v11.js production, main.js legacy):
// payEvent, saveFromWeek and transferSave. Accounting semantics are documented
// in docs/FINANCIAL-INVARIANTS.md ("Transaction reconciliation"). Extracted with
// zero behavior change (cycle 142 P2-R); contract tests and mutation controls
// live in tools/check-transaction-reconciliation.mjs.
import { spentByType, savedInLedger } from './money.js';

// Unrounded balance after a deduction. The sites use this value (not the
// cent-rounded stored balance) for the below-zero confirm and coherence checks.
export function balanceAfter(balance, amount){
  return balance - amount;
}

// Payment (need / want / recurring event): balance drops by amount; the
// ledger records the spend as a NEGATIVE amount tagged with the event type.
export function paymentTransaction(balance, amount, type, title, { entryId, date } = {}){
  const after = balanceAfter(balance, amount);
  return {
    after,
    balance: +after.toFixed(2),
    entry: { id: entryId, desc: title, amount: -amount, type, date }
  };
}

// Savings transfer (saveFromWeek and transferSave): balance drops by amount,
// savings rises by amount, and the ledger records a POSITIVE amount with
// type 'save'. A naive ledger sum therefore does not reconcile with balance;
// savedInLedger reads save entries as positive money moved out of spendable.
export function savingsTransaction(balance, savings, amount, { entryId, date } = {}){
  const after = balanceAfter(balance, amount);
  return {
    after,
    balance: +after.toFixed(2),
    savings: +(savings + amount).toFixed(2),
    entry: { id: entryId, desc: 'Savings transfer', amount, type: 'save', date }
  };
}

// Apply a payment to app state. Order matches the original payEvent site:
// ledger entry first, then the rounded balance.
export function applyPayment(state, { amount, type, title, entryId, date }){
  const tx = paymentTransaction(state.profile.balance, amount, type, title, { entryId, date });
  state.ledger.push(tx.entry);
  state.profile.balance = tx.balance;
  return tx;
}

// Apply a savings transfer to app state. Order matches the original
// saveFromWeek / transferSave sites: balance, savings, then ledger entry.
export function applySavings(state, { amount, entryId, date }){
  const tx = savingsTransaction(state.profile.balance, state.profile.savings, amount, { entryId, date });
  state.profile.balance = tx.balance;
  state.profile.savings = tx.savings;
  state.ledger.push(tx.entry);
  return tx;
}

const cents = value => Math.round((Number(value) || 0) * 100);

// Weekly reconciliation identity behind the finishWeek report:
//   remaining = start - needs - wants - recurring - saved
// needs/wants/recurring/saved are computed exactly as finishWeek computes them
// (spentByType / savedInLedger). Compared in whole cents because each site
// stores a cent-rounded balance.
export function reconcileWeek(start, ledger = [], remaining){
  const needs = spentByType(ledger, 'need');
  const wants = spentByType(ledger, 'want');
  const recurring = spentByType(ledger, 'recurring');
  const saved = savedInLedger(ledger);
  const expectedRemaining = start - needs - wants - recurring - saved;
  const discrepancyCents = cents(remaining) - cents(expectedRemaining);
  return { start, needs, wants, recurring, saved, remaining, expectedRemaining, discrepancyCents, balanced: discrepancyCents === 0 };
}
