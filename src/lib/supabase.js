import { createClient } from '@supabase/supabase-js';
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!supabaseUrl || !supabaseServiceRoleKey) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env');
}
export const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);
export const getSupabaseBucket = () => {
    const bucket = process.env.SUPABASE_BUCKET;
    if (!bucket) {
        throw new Error('Missing SUPABASE_BUCKET in .env');
    }
    return bucket;
};
export const extractStoragePathFromUrl = (url, bucket) => {
    try {
        const parsed = new URL(url);
        const marker = `/storage/v1/object/public/${bucket}/`;
        const idx = parsed.pathname.indexOf(marker);
        if (idx === -1)
            return null;
        const storagePath = decodeURIComponent(parsed.pathname.slice(idx + marker.length));
        return storagePath || null;
    }
    catch {
        return null;
    }
};
