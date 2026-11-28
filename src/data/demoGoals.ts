export type SavingMode = 'TREASURER_POOL' | 'INDIVIDUAL_SAVE';
export type PactPolicy = 'FLEXIBLE' | 'COMMITTED' | 'FIXED_GIFT';

export interface MobileMember {
  id: string;
  name: string;
  role: 'ADMIN' | 'TREASURER' | 'MEMBER';
  paidInr: number;
  pendingThisWeek: boolean;
  streak: number;
}

export interface MobileExpense {
  id: string;
  title: string;
  paidBy: string;
  amountInr: number;
  receiptUri: string;
  date: string;
}

export interface MobileGiftOption {
  id: string;
  title: string;
  priceInr: number;
  votes: number;
  votedByMe: boolean;
}

export interface MobileGoal {
  id: string;
  title: string;
  category: 'TRIP' | 'TREK' | 'WEEKLY_ACTIVITY' | 'BIRTHDAY_GIFT';
  savingMode: SavingMode;
  targetInr: number;
  weeklyPerMemberInr: number;
  weeks: number;
  inviteCode: string;
  treasurerName?: string;
  treasurerUpi?: string;
  pact: PactPolicy;
  pactSummary: string;
  isSecretGift: boolean;
  recipientName?: string;
  members: MobileMember[];
  expenses: MobileExpense[];
  poll: MobileGiftOption[];
}

export const INITIAL_GOALS: MobileGoal[] = [
  {
    id: 'g_goa',
    title: 'Goa Dec Trip · 4 Days',
    category: 'TRIP',
    savingMode: 'INDIVIDUAL_SAVE',
    targetInr: 30000,
    weeklyPerMemberInr: 500,
    weeks: 10,
    inviteCode: 'goa-26',
    pact: 'COMMITTED',
    pactSummary: 'Non-refundable once train tickets and stay are booked, unless another friend takes your spot.',
    isSecretGift: false,
    members: [
      { id: 'u_you', name: 'You', role: 'ADMIN', paidInr: 2500, pendingThisWeek: true, streak: 5 },
      { id: 'u_priya', name: 'Priya', role: 'MEMBER', paidInr: 3000, pendingThisWeek: false, streak: 6 },
      { id: 'u_rahul', name: 'Rahul', role: 'MEMBER', paidInr: 3000, pendingThisWeek: false, streak: 6 },
      { id: 'u_aarav', name: 'Aarav', role: 'MEMBER', paidInr: 2000, pendingThisWeek: true, streak: 4 },
    ],
    expenses: [
      { id: 'e1', title: 'Train Tickets Advance', paidBy: 'Priya', amountInr: 6400, receiptUri: 'IRCTC_Receipt.jpg', date: 'Nov 24' },
    ],
    poll: [],
  },
  {
    id: 'g_coorg',
    title: 'Coorg Weekend Trek',
    category: 'TREK',
    savingMode: 'TREASURER_POOL',
    targetInr: 18000,
    weeklyPerMemberInr: 500,
    weeks: 6,
    inviteCode: 'crg-14',
    treasurerName: 'Rahul',
    treasurerUpi: 'rahul@okicici',
    pact: 'FLEXIBLE',
    pactSummary: '100% refundable anytime before homestay and travel are booked.',
    isSecretGift: false,
    members: [
      { id: 'u_you', name: 'You', role: 'MEMBER', paidInr: 2500, pendingThisWeek: true, streak: 5 },
      { id: 'u_rahul', name: 'Rahul', role: 'TREASURER', paidInr: 3000, pendingThisWeek: false, streak: 6 },
      { id: 'u_priya', name: 'Priya', role: 'MEMBER', paidInr: 3000, pendingThisWeek: false, streak: 6 },
      { id: 'u_aarav', name: 'Aarav', role: 'MEMBER', paidInr: 2000, pendingThisWeek: true, streak: 4 },
    ],
    expenses: [
      { id: 'ce1', title: 'Homestay Advance', paidBy: 'Rahul', amountInr: 7200, receiptUri: 'Homestay_Bill.png', date: 'Nov 25' },
    ],
    poll: [],
  },
  {
    id: 'g_rohan',
    title: "Rohan's 24th Birthday",
    category: 'BIRTHDAY_GIFT',
    savingMode: 'TREASURER_POOL',
    targetInr: 6000,
    weeklyPerMemberInr: 250,
    weeks: 4,
    inviteCode: 'sec-9x2',
    treasurerName: 'Priya',
    treasurerUpi: 'priya@okaxis',
    pact: 'FIXED_GIFT',
    pactSummary: 'Fixed gift split — if anyone drops out before purchase, remaining friends are notified to adjust.',
    isSecretGift: true,
    recipientName: 'Rohan',
    members: [
      { id: 'u_you', name: 'You', role: 'MEMBER', paidInr: 750, pendingThisWeek: true, streak: 3 },
      { id: 'u_priya', name: 'Priya', role: 'TREASURER', paidInr: 1000, pendingThisWeek: false, streak: 4 },
      { id: 'u_rahul', name: 'Rahul', role: 'MEMBER', paidInr: 1000, pendingThisWeek: false, streak: 4 },
    ],
    expenses: [],
    poll: [
      { id: 'p1', title: 'Nike Court Vision Sneakers', priceInr: 4995, votes: 4, votedByMe: true },
      { id: 'p2', title: 'Casio Vintage Watch', priceInr: 4295, votes: 2, votedByMe: false },
      { id: 'p3', title: 'Amazon E-Gift Card', priceInr: 5500, votes: 1, votedByMe: false },
    ],
  },
];
