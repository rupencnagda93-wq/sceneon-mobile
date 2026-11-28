/**
 * Secret Gift Mode — Gift Idea Poll & Budget Fit Calculator
 */

export interface GiftPollOption {
  id: string;
  goalId: string;
  title: string;
  estimatedPriceInr: number;
  productUrl?: string;
  proposedByUserId: string;
  voterUserIds: string[];
}

export interface GiftPollResult {
  optionId: string;
  title: string;
  estimatedPriceInr: number;
  voteCount: number;
  fitsCurrentBudget: boolean;
  shortfallInr: number;
  perMemberCostInr: number;
}

/**
 * Ranks gift poll options by vote count (tie-breaker: lower price first)
 * and checks whether each option fits the group's target budget.
 */
export function rankGiftPollOptions(
  options: GiftPollOption[],
  goalTargetInr: number,
  activeMemberCount: number
): GiftPollResult[] {
  const safeMembers = Math.max(1, activeMemberCount);

  return [...options]
    .sort((a, b) => {
      if (b.voterUserIds.length !== a.voterUserIds.length) {
        return b.voterUserIds.length - a.voterUserIds.length;
      }
      return a.estimatedPriceInr - b.estimatedPriceInr;
    })
    .map((opt) => {
      const shortfallInr = Math.max(0, opt.estimatedPriceInr - goalTargetInr);
      return {
        optionId: opt.id,
        title: opt.title,
        estimatedPriceInr: opt.estimatedPriceInr,
        voteCount: opt.voterUserIds.length,
        fitsCurrentBudget: shortfallInr === 0,
        shortfallInr,
        perMemberCostInr: Math.ceil(opt.estimatedPriceInr / safeMembers),
      };
    });
}
