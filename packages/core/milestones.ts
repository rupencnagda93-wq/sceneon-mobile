/**
 * Milestone Generator & Group Pact Dropout Calculator
 * Breaks big goals into small, low-friction checkpoints and computes transparent ledger balances.
 */

import type {
  ContributionFrequency,
  DropoutPolicy,
  GoalMember,
  LedgerExpense,
  Milestone,
} from './types';

export interface MilestonePlanInput {
  goalId: string;
  targetAmountInr: number;
  memberCount: number;
  frequency: ContributionFrequency;
  startDate: string; // YYYY-MM-DD
  targetDate: string; // YYYY-MM-DD
}

const DAYS_PER_FREQUENCY: Record<Exclude<ContributionFrequency, 'ONE_TIME'>, number> = {
  WEEKLY: 7,
  BIWEEKLY: 14,
  MONTHLY: 30,
};

function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/**
 * Splits a group target into evenly spaced micro-milestones so friends save in small steps.
 */
export function generateMilestones(input: MilestonePlanInput): Milestone[] {
  const { goalId, targetAmountInr, memberCount, frequency, startDate, targetDate } = input;

  if (targetAmountInr <= 0 || memberCount <= 0) {
    throw new Error('Target amount and member count must be greater than zero.');
  }

  const startMs = Date.parse(`${startDate}T00:00:00Z`);
  const endMs = Date.parse(`${targetDate}T00:00:00Z`);
  const totalDays = Math.max(1, Math.round((endMs - startMs) / (1000 * 60 * 60 * 24)));

  if (frequency === 'ONE_TIME') {
    return [
      {
        id: `${goalId}_ms_1`,
        goalId,
        title: 'Full Goal Contribution',
        targetAmountInr: Math.ceil(targetAmountInr),
        perMemberTargetInr: Math.ceil(targetAmountInr / memberCount),
        dueDate: targetDate,
        isBookingCheckpoint: true,
      },
    ];
  }

  const stepDays = DAYS_PER_FREQUENCY[frequency];
  const count = Math.max(1, Math.floor(totalDays / stepDays));
  const perStepGroupAmount = Math.ceil(targetAmountInr / count);
  const perStepMemberAmount = Math.ceil(perStepGroupAmount / memberCount);

  const milestones: Milestone[] = [];
  for (let i = 1; i <= count; i++) {
    const dueDate = i === count ? targetDate : addDays(startDate, i * stepDays);
    const pct = Math.round((i / count) * 100);
    const isBookingCheckpoint = pct >= 30 && (i === Math.ceil(count * 0.3) || i === count);

    milestones.push({
      id: `${goalId}_ms_${i}`,
      goalId,
      title:
        i === count
          ? 'Final Checkpoint (100%)'
          : `Checkpoint ${i} (${pct}%)`,
      targetAmountInr: perStepGroupAmount,
      perMemberTargetInr: perStepMemberAmount,
      dueDate,
      isBookingCheckpoint,
    });
  }

  return milestones;
}

/**
 * Calculates the impact when a member drops out, following the goal's Upfront Group Pact.
 */
export function calculateDropoutImpact(params: {
  targetAmountInr: number;
  policy: DropoutPolicy;
  isBookingLocked: boolean;
  members: GoalMember[];
  droppingUserId: string;
}) {
  const { targetAmountInr, policy, isBookingLocked, members, droppingUserId } = params;
  const droppingMember = members.find((m) => m.userId === droppingUserId);
  if (!droppingMember) {
    throw new Error('Member not found in goal.');
  }

  const remainingActive = members.filter(
    (m) => m.status === 'ACTIVE' && m.userId !== droppingUserId
  );

  const refundEligibleInr =
    policy === 'COMMITTED' && isBookingLocked ? 0 : droppingMember.verifiedPaidInr;

  const updatedPerMemberShareInr =
    remainingActive.length > 0
      ? Math.ceil(targetAmountInr / remainingActive.length)
      : targetAmountInr;

  return {
    droppingUserId,
    refundEligibleInr,
    forfeitedAmountInr: droppingMember.verifiedPaidInr - refundEligibleInr,
    remainingMemberCount: remainingActive.length,
    updatedPerMemberShareInr,
  };
}

/**
 * Computes transparent Receipt-Backed Ledger totals for a goal.
 */
export function computeLedgerSummary(members: GoalMember[], expenses: LedgerExpense[]) {
  const totalVerifiedCollectedInr = members.reduce((sum, m) => sum + m.verifiedPaidInr, 0);
  const totalSpentInr = expenses.reduce((sum, e) => sum + e.amountInr, 0);

  return {
    totalVerifiedCollectedInr,
    totalSpentInr,
    remainingBalanceInr: totalVerifiedCollectedInr - totalSpentInr,
    receiptCount: expenses.length,
  };
}
