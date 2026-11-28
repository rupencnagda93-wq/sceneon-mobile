/**
 * Treasurer Handoff Logic
 * Safely transfers a Treasurer Pool goal to a new Treasurer with a single UPI settlement
 * and a mandatory Receipt-Backed Ledger record so zero rupees go unaccounted.
 */

import { computeLedgerSummary } from './milestones';
import { buildUpiDeepLink } from './upi';
import type { GoalMember, LedgerExpense } from './types';

export interface TreasurerHandoffRequest {
  goalId: string;
  goalTitle: string;
  outgoingTreasurerName: string;
  incomingTreasurerUserId: string;
  incomingTreasurerName: string;
  incomingTreasurerUpiId: string;
  members: GoalMember[];
  expenses: LedgerExpense[];
}

export interface TreasurerHandoffPlan {
  goalId: string;
  incomingTreasurerUserId: string;
  incomingTreasurerUpiId: string;
  balanceToTransferInr: number;
  upiTransferLink: string | null; // null if remaining balance is ₹0
  handoffNote: string;
}

/**
 * Calculates the exact remaining balance the outgoing Treasurer must transfer
 * to the incoming Treasurer and generates the pre-filled UPI handoff link.
 */
export function buildTreasurerHandoffPlan(
  req: TreasurerHandoffRequest
): TreasurerHandoffPlan {
  const { remainingBalanceInr } = computeLedgerSummary(req.members, req.expenses);
  const balanceToTransferInr = Math.max(0, remainingBalanceInr);

  const handoffNote = `SceneOn Treasurer Handoff: ${req.outgoingTreasurerName} to ${req.incomingTreasurerName} (${req.goalTitle})`;

  const upiTransferLink =
    balanceToTransferInr > 0
      ? buildUpiDeepLink({
          payeeVpa: req.incomingTreasurerUpiId,
          payeeName: req.incomingTreasurerName,
          amountInr: balanceToTransferInr,
          transactionNote: `Handoff ${req.goalTitle}`,
        })
      : null;

  return {
    goalId: req.goalId,
    incomingTreasurerUserId: req.incomingTreasurerUserId,
    incomingTreasurerUpiId: req.incomingTreasurerUpiId,
    balanceToTransferInr,
    upiTransferLink,
    handoffNote,
  };
}
