import { getSupabase } from './supabase';

export interface AuthSessionUser {
  id: string;
  email?: string;
  phone?: string;
  name: string;
  upiId: string;
}

/**
 * Sends a 6-digit OTP via Email (works free out-of-the-box on Supabase)
 * or Indian Phone (+91, once an SMS provider like Twilio/MSG91 is enabled).
 */
export async function sendOtp(params: { type: 'email' | 'phone'; value: string }) {
  const supabase = getSupabase();
  if (!supabase) {
    return { ok: false, error: 'Supabase is not configured yet. Use Offline Demo Mode to test.' };
  }

  if (params.type === 'email') {
    const { error } = await supabase.auth.signInWithOtp({ email: params.value.trim().toLowerCase() });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }

  const digits = params.value.replace(/\D/g, '');
  const phone = digits.length === 10 ? `+91${digits}` : `+${digits}`;
  const { error } = await supabase.auth.signInWithOtp({ phone });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

/**
 * Verifies the 6-digit OTP and ensures a row exists in `public.profiles`.
 */
export async function verifyOtp(params: {
  type: 'email' | 'phone';
  value: string;
  token: string;
  displayName?: string;
}): Promise<{ user?: AuthSessionUser; error?: string }> {
  const supabase = getSupabase();
  if (!supabase) return { error: 'Supabase not configured.' };

  const digits = params.value.replace(/\D/g, '');
  const phone = digits.length === 10 ? `+91${digits}` : `+${digits}`;

  const { data, error } =
    params.type === 'email'
      ? await supabase.auth.verifyOtp({
          email: params.value.trim().toLowerCase(),
          token: params.token.trim(),
          type: 'email',
        })
      : await supabase.auth.verifyOtp({
          phone,
          token: params.token.trim(),
          type: 'sms',
        });

  if (error || !data.user) {
    return { error: error?.message || 'Invalid or expired OTP.' };
  }

  const fallbackName = params.displayName?.trim() || data.user.email?.split('@')[0] || 'Friend';
  const fallbackPhone = data.user.phone || `email_${data.user.id.slice(0, 8)}`;

  await supabase.from('profiles').upsert(
    {
      id: data.user.id,
      name: fallbackName,
      phone: fallbackPhone,
    },
    { onConflict: 'id' }
  );

  const { data: prof } = await supabase
    .from('profiles')
    .select('name, upi_id')
    .eq('id', data.user.id)
    .single();

  return {
    user: {
      id: data.user.id,
      email: data.user.email,
      phone: data.user.phone,
      name: prof?.name || fallbackName,
      upiId: prof?.upi_id || '',
    },
  };
}

export async function signOutUser() {
  const supabase = getSupabase();
  if (supabase) await supabase.auth.signOut();
}
