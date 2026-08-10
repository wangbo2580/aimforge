// Supabase session refresh proxy.
// Keep the site operational when authentication environment variables are absent.

import { type NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

function hasSupabaseSessionCookie(request: NextRequest, supabaseUrl: string) {
  let storageKey: string;

  try {
    const projectRef = new URL(supabaseUrl).hostname.split('.')[0];
    storageKey = `sb-${projectRef}-auth-token`;
  } catch {
    // Preserve the previous behavior when configuration is malformed so the
    // Supabase client can surface the real configuration error.
    return true;
  }

  return request.cookies.getAll().some(({ name, value }) => {
    if (!value) return false;
    if (name === storageKey) return true;

    const chunkSuffix = name.slice(storageKey.length);
    return /^\.(0|[1-9]\d*)$/.test(chunkSuffix);
  });
}

export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Anonymous visitors do not have a session to refresh. Skipping Supabase
  // here avoids client setup and an unnecessary external auth request.
  if (!url || !anon || !hasSupabaseSessionCookie(request, url)) {
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, anon, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  // Refresh the auth session and propagate updated cookies to the response.
  await supabase.auth.getUser();
  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
