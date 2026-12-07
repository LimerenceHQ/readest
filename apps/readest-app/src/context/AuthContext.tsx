import type { User } from '@supabase/supabase-js';

// Account-dependent code can still distinguish local mode from a cloud session.
const signedOut: { token: string | null; user: User | null } = { token: null, user: null };

export const useAuth = () => signedOut;
