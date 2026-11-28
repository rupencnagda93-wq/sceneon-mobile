import { getSupabase, uploadReceiptImage } from './supabase';
import type { MobileGoal } from '../data/demoGoals';

/**
 * Fetches all active goals for the signed-in user along with members, expenses, and gift poll options.
 * Returns null if Supabase is not configured (caller stays in Offline Demo Mode).
 */
export async function fetchUserGoals(): Promise<MobileGoal[] | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const { data: goals, error } = await supabase
    .from('goals')
    .select(
      `
      id, title, category, saving_mode, target_amount_inr, target_date,
      invite_code, treasurer_upi_id, dropout_policy, pact_summary,
      is_secret_gift, gift_recipient_name,
      goal_members ( user_id, role, verified_paid_inr, current_streak, profiles ( name ) ),
      ledger_expenses ( id, title, amount_inr, receipt_image_url, spent_at, profiles ( name ) ),
      gift_poll_options ( id, title, estimated_price_inr, gift_poll_votes ( user_id ) )
    `
    )
    .order('created_at', { ascending: false });

  if (error || !goals) return null;

  const { data: sessionData } = await supabase.auth.getUser();
  const myId = sessionData.user?.id;

  return goals.map((g: any) => {
    const members = (g.goal_members || []).map((m: any) => ({
      id: m.user_id === myId ? 'u_you' : m.user_id,
      name: m.user_id === myId ? 'You' : m.profiles?.name || 'Friend',
      role: m.role,
      paidInr: m.verified_paid_inr || 0,
      pendingThisWeek: false,
      streak: m.current_streak || 0,
    }));

    const treasurer = members.find((m: any) => m.role === 'TREASURER');

    return {
      id: g.id,
      title: g.title,
      category: g.category,
      savingMode: g.saving_mode,
      targetInr: g.target_amount_inr,
      weeklyPerMemberInr: Math.ceil(g.target_amount_inr / Math.max(1, members.length) / 6),
      weeks: 6,
      inviteCode: g.invite_code,
      treasurerName: treasurer?.name,
      treasurerUpi: g.treasurer_upi_id || undefined,
      pact: g.dropout_policy,
      pactSummary: g.pact_summary,
      isSecretGift: Boolean(g.is_secret_gift),
      recipientName: g.gift_recipient_name || undefined,
      members,
      expenses: (g.ledger_expenses || []).map((e: any) => ({
        id: e.id,
        title: e.title,
        paidBy: e.profiles?.name || 'Treasurer',
        amountInr: e.amount_inr,
        receiptUri: e.receipt_image_url,
        date: e.spent_at,
      })),
      poll: (g.gift_poll_options || []).map((p: any) => ({
        id: p.id,
        title: p.title,
        priceInr: p.estimated_price_inr,
        votes: (p.gift_poll_votes || []).length,
        votedByMe: (p.gift_poll_votes || []).some((v: any) => v.user_id === myId),
      })),
    };
  });
}

/**
 * Persists a newly created goal and adds the creator as ADMIN / TREASURER.
 */
export async function persistNewGoal(userId: string, goal: MobileGoal): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('goals')
    .insert({
      title: goal.title,
      category: goal.category,
      saving_mode: goal.savingMode,
      target_amount_inr: goal.targetInr,
      frequency: 'WEEKLY',
      target_date: new Date(Date.now() + goal.weeks * 7 * 86400000).toISOString().slice(0, 10),
      treasurer_user_id: goal.savingMode === 'TREASURER_POOL' ? userId : null,
      treasurer_upi_id: goal.savingMode === 'TREASURER_POOL' ? goal.treasurerUpi || null : null,
      dropout_policy: goal.pact,
      pact_summary: goal.pactSummary,
      is_secret_gift: goal.isSecretGift,
      gift_recipient_name: goal.recipientName || null,
      created_by_user_id: userId,
    })
    .select('id')
    .single();

  if (error || !data) return null;

  await supabase.from('goal_members').insert({
    goal_id: data.id,
    user_id: userId,
    role: goal.savingMode === 'TREASURER_POOL' ? 'TREASURER' : 'ADMIN',
    status: 'ACTIVE',
    accepted_pact_at: new Date().toISOString(),
  });

  return data.id as string;
}

/**
 * Logs a receipt-backed expense to Supabase Storage + `public.ledger_expenses`.
 */
export async function persistReceiptExpense(params: {
  goalId: string;
  userId: string;
  title: string;
  amountInr: number;
  localReceiptUri: string;
}) {
  const supabase = getSupabase();
  if (!supabase) return null;

  const receiptUrl = await uploadReceiptImage(params.goalId, params.localReceiptUri);
  const { error } = await supabase.from('ledger_expenses').insert({
    goal_id: params.goalId,
    paid_by_user_id: params.userId,
    title: params.title,
    amount_inr: params.amountInr,
    receipt_image_url: receiptUrl,
  });

  return error ? null : receiptUrl;
}

/**
 * Subscribes to live Postgres changes on contributions, ledger expenses, and gift votes.
 */
export function subscribeToLiveUpdates(onChange: () => void): () => void {
  const supabase = getSupabase();
  if (!supabase) return () => {};

  const channel = supabase
    .channel('sceneon-live-sync')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'contributions' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'ledger_expenses' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'gift_poll_votes' }, onChange)
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
