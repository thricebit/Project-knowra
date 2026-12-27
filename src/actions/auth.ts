"use server";

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";
import type { UserRole } from "@/lib/auth-redirects";

export interface AuthActionResult<T = unknown> {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
}

export interface SignUpInput {
  name: string;
  email: string;
  password: string;
  confirmPassword?: string;
  username?: string;
}

export interface SignInInput {
  email: string;
  password: string;
}

export interface ForgotPasswordInput {
  email: string;
}

export interface UpdatePasswordInput {
  password: string;
  confirmPassword?: string;
}

/**
 * Validates basic email format server-side.
 */
function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Resolves and validates the configured application site origin.
 * Requires NEXT_PUBLIC_SITE_URL to be an absolute HTTP or HTTPS URL with a valid hostname.
 * Permits http://localhost (and local IP/ports) for local development.
 * Removes trailing slashes before returning.
 */
function getApplicationSiteUrl(): string | null {
  const rawUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

  if (!rawUrl) {
    return null;
  }

  try {
    const parsed = new URL(rawUrl);

    // Only allow http: (strictly for localhost development) or https:
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }

    if (parsed.protocol === "http:" && parsed.hostname !== "localhost" && parsed.hostname !== "127.0.0.1") {
      return null;
    }

    if (!parsed.hostname) {
      return null;
    }

    // Return origin without trailing slash (e.g. "http://localhost:3000" or "https://knowra.com")
    return parsed.origin;
  } catch {
    return null;
  }
}

/**
 * Registers a new user with Supabase Auth and provisions their Profile,
 * UserStats, and UserPreferences via the public.handle_new_user() database trigger.
 */
export async function signUpAction(input: SignUpInput): Promise<AuthActionResult> {
  try {
    const name = input.name?.trim() || "";
    const email = input.email?.trim().toLowerCase() || "";
    const password = input.password || "";
    const confirmPassword = input.confirmPassword;
    const rawUsername = input.username?.trim();

    if (!name) {
      return { success: false, error: "Full Name is required." };
    }

    if (!email || !isValidEmail(email)) {
      return { success: false, error: "A valid email address is required." };
    }

    if (!password || password.length < 8) {
      return { success: false, error: "Password must be at least 8 characters long." };
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return { success: false, error: "Passwords do not match." };
    }

    const siteUrl = getApplicationSiteUrl();

    if (!siteUrl) {
      return {
        success: false,
        error: "Server configuration error: valid NEXT_PUBLIC_SITE_URL is required for email confirmation.",
      };
    }

    const supabase = await createClient();

    // Map metadata strictly to what public.handle_new_user() reads:
    // - display_name (with full_name and name fallbacks)
    // - username (optional candidate string)
    const metadata: Record<string, string> = {
      display_name: name,
      full_name: name,
    };

    if (rawUsername) {
      metadata.username = rawUsername;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: metadata,
        emailRedirectTo: `${siteUrl}/auth/callback?next=/dashboard`,
      },
    });

    if (error) {
      // Return safe client-facing error message without internal stack traces
      return { success: false, error: error.message };
    }

    // Handle Supabase duplicate email identity detection
    // Note: If email confirmations are enabled and email is duplicate, identities can be empty
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return {
        success: false,
        error: "An account with this email address already exists.",
      };
    }

    return {
      success: true,
      message: "Registration successful! Please check your email to confirm your account.",
      data: {
        userId: data.user?.id,
        email: data.user?.email,
      },
    };
  } catch {
    return {
      success: false,
      error: "An unexpected error occurred during registration. Please try again.",
    };
  }
}

export interface SignInResultData {
  userId?: string;
  email?: string;
  role: UserRole;
}

/**
 * Authenticates an existing user with email and password.
 * Returns the verified user's database role for authoritative client redirection.
 */
export async function signInAction(input: SignInInput): Promise<AuthActionResult<SignInResultData>> {
  try {
    const email = input.email?.trim().toLowerCase() || "";
    const password = input.password || "";

    if (!email || !isValidEmail(email)) {
      return { success: false, error: "Please enter a valid email address." };
    }

    if (!password) {
      return { success: false, error: "Password is required." };
    }

    const supabase = await createClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    let role: UserRole | null = null;
    if (data.user?.id) {
      try {
        const profile = await prisma.profile.findUnique({
          where: { id: data.user.id },
          select: { role: true },
        });
        if (profile?.role === "ADMIN" || profile?.role === "USER") {
          role = profile.role as UserRole;
        }
      } catch (dbError) {
        console.error("signInAction: failed to query profile role", dbError);
      }
    }

    if (!role) {
      // Fail closed: If user cannot be verified against database profiles,
      // terminate the Supabase session immediately and return an explicit error.
      await supabase.auth.signOut();
      return {
        success: false,
        error: "Unable to verify account authorization. Please try again or contact support.",
      };
    }

    return {
      success: true,
      message: "Signed in successfully.",
      data: {
        userId: data.user?.id,
        email: data.user?.email,
        role,
      },
    };
  } catch {
    return {
      success: false,
      error: "An unexpected error occurred during sign in. Please try again.",
    };
  }
}

/**
 * Signs out the currently authenticated user and clears session cookies.
 */
export async function signOutAction(): Promise<AuthActionResult> {
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, message: "Signed out successfully." };
  } catch {
    return {
      success: false,
      error: "An unexpected error occurred during sign out. Please try again.",
    };
  }
}

/**
 * Sends a password recovery email.
 * Avoids user enumeration by returning a generic success message.
 */
export async function forgotPasswordAction(input: ForgotPasswordInput): Promise<AuthActionResult> {
  try {
    const email = input.email?.trim().toLowerCase() || "";

    if (!email || !isValidEmail(email)) {
      return { success: false, error: "Please enter a valid email address." };
    }

    const siteUrl = getApplicationSiteUrl();

    if (!siteUrl) {
      return {
        success: false,
        error: "Server configuration error: valid NEXT_PUBLIC_SITE_URL is required for password recovery.",
      };
    }

    const supabase = await createClient();

    // The callback route handles exchanging the recovery token for an active session
    // and safely routing to the reset-password destination.
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${siteUrl}/auth/callback?next=/reset-password`,
    });

    if (error) {
      // If Supabase rate-limits or throws, report the failure safely
      return { success: false, error: error.message };
    }

    // Generic success response prevents user enumeration
    return {
      success: true,
      message: "If an account exists with this email, a password reset link has been sent.",
    };
  } catch {
    return {
      success: false,
      error: "An unexpected error occurred while requesting password reset.",
    };
  }
}

/**
 * Updates the password for an authenticated recovery session.
 * Requires a valid session validated via getUser().
 */
export async function updatePasswordAction(input: UpdatePasswordInput): Promise<AuthActionResult> {
  try {
    const password = input.password || "";
    const confirmPassword = input.confirmPassword;

    if (!password || password.length < 8) {
      return { success: false, error: "New password must be at least 8 characters long." };
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return { success: false, error: "Passwords do not match." };
    }

    const supabase = await createClient();

    // Verify session authenticity server-side using getUser()
    const { data: { user }, error: userError } = await supabase.auth.getUser();

    if (userError || !user) {
      return {
        success: false,
        error: "Unauthorized or expired recovery session. Please request a new reset link.",
      };
    }

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      return { success: false, error: error.message };
    }

    return {
      success: true,
      message: "Password updated successfully.",
    };
  } catch {
    return {
      success: false,
      error: "An unexpected error occurred while updating your password.",
    };
  }
}

