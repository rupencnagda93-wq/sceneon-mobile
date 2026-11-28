import 'react-native-url-polyfill/auto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cached: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (cached) return cached;
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || url.includes('YOUR_PROJECT_ID')) {
    return null;
  }
  cached = createClient(url, key);
  return cached;
}

/**
 * Uploads a selected receipt image URI to Supabase Storage (`receipts` bucket)
 * and returns its public/signed URL. Falls back to local URI in offline demo mode.
 */
export async function uploadReceiptImage(goalId: string, localUri: string): Promise<string> {
  const supabase = getSupabase();
  if (!supabase) return localUri;

  const response = await fetch(localUri);
  const blob = await response.blob();
  const path = `${goalId}/${Date.now()}.jpg`;

  const { error } = await supabase.storage.from('receipts').upload(path, blob, {
    contentType: 'image/jpeg',
    upsert: false,
  });

  if (error) {
    throw new Error(`Receipt upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from('receipts').getPublicUrl(path);
  return data.publicUrl;
}
