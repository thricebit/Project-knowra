import { createServerClient } from "@supabase/ssr";
import type { User } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";

/**
 * Updates the user session and synchronizes auth cookies between request and response.
 * Intended to be invoked by the Next.js middleware / proxy layer.
 * Returns both the refreshed NextResponse and the verified Supabase User.
 */
export async function updateSession(
  request: NextRequest
): Promise<{ response: NextResponse; user: User | null }> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Missing Supabase environment variables: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY must be defined."
    );
  }

  // Create an initial unmodified response
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        // Update cookies on the incoming request so downstream Server Components see them
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        
        // Re-create the response to forward updated request headers
        response = NextResponse.next({
          request,
        });

        // Set the refreshed cookies on the outgoing response so the browser persists them
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // Refresh auth tokens if expired by calling getUser()
  // IMPORTANT: Do NOT use getSession(), as getUser() validates the token against Supabase Auth servers
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  return {
    response,
    user: error ? null : user,
  };
}

