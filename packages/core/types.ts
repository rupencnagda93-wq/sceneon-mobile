/**
 * Core Domain Models for the India-First Group Savings & Event App
 * Zero-custody architecture supporting Treasurer Pool Mode & Individual Save Mode.
 */

export type CurrencyCode = 'INR';

export type SavingMode = 'TREASURER_POOL' | 'INDIVIDUAL_SAVE';

export type GoalCategory =
  | 'TRIP'
  | 'WEEKLY_ACTIVITY'
  | 'MOVIE_PARTY'
  | 'TREK'
  | 'BIRTHDAY_GIFT'
  | 'WEDDING_GIFT'
  | 'OTHER';

export type DropoutPolicy = 'FLEXIBLE' | 'COMMITTED' | 'FIXED_GIFT';

export type ContributionFrequency = 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY' | 'ONE_TIME';

export type MemberRole = 'ADMIN' | 'TREASURER' | 'MEMBER';

export type MemberStatus = 'INVITED' | 'ACTIVE' | 'DROPPED_OUT';

export type ContributionStatus = 'PENDING' | 'CLAIMED_PAID' | 'VERIFIED' | 'REFUNDED';

export interface UserProfile {
  id: string;
  name: string;
  phone: string; // E.164 or 10-digit Indian mobile
  upiId?: string; // e.g., "rahul@okaxis" — required if acting as Treasurer
  avatarUrl?: string;
  createdAt: string;
}

export interface GroupPact {
  policy: DropoutPolicy;
  summary: string;
  customRuleNote?: string;
  lockedAt?: string; // ISO timestamp once bookings are finalized
}

export interface Milestone {
  id: string;
  goalId: string;
  title: string; // e.g., "Week 1 Save" or "Book Train Tickets (30%)"
  targetAmountInr: number;
  perMemberTargetInr: number;
  dueDate: string; // YYYY-MM-DD
  isBookingCheckpoint: boolean;
  completedAt?: string;
}

export interface GoalMember {
  userId: string;
  name: string;
  role: MemberRole;
  status: MemberStatus;
  acceptedPactAt?: string;
  pledgedShareInr: number;
  verifiedPaidInr: number;
  currentStreak: number;
}

export interface Contribution {
  id: string;
  goalId: string;
  milestoneId?: string;
  memberUserId: string;
  recipientUserId?: string; // Treasurer (in TREASURER_POOL) or Buyer (at booking in INDIVIDUAL_SAVE)
  amountInr: number;
  status: ContributionStatus;
  upiTxnRef?: string; // Optional UTR / UPI transaction reference
  proofImageUrl?: string;
  claimedAt?: string;
  verifiedAt?: string;
  verifiedByUserId?: string;
}

export interface LedgerExpense {
  id: string;
  goalId: string;
  paidByUserId: string;
  title: string; // e.g., "Goa Airbnb Advance"
  amountInr: number;
  receiptImageUrl: string; // Mandatory for Receipt-Backed Ledger transparency
  notes?: string;
  spentAt: string;
  createdAt: string;
}

export interface SavingsGoal {
  id: string;
  title: string;
  category: GoalCategory;
  currency: CurrencyCode;
  savingMode: SavingMode;
  targetAmountInr: number;
  frequency: ContributionFrequency;
  targetDate: string; // YYYY-MM-DD
  treasurerUserId?: string; // Required when savingMode === 'TREASURER_POOL'
  treasurerUpiId?: string;
  pact: GroupPact;
  isSecretGift: boolean; // Hides goal from recipient
  giftRecipientName?: string;
  members: GoalMember[];
  milestones: Milestone[];
  createdByUserId: string;
  createdAt: string;
}
