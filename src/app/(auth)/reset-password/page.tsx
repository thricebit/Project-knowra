"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Loader2, CheckCircle2 } from "lucide-react";
import { updatePasswordAction } from "@/actions/auth";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);

    try {
      const result = await updatePasswordAction({
        password,
        confirmPassword,
      });

      if (!result.success) {
        setError(
          result.error || "Unable to update password. Please request a new reset link."
        );
        return;
      }

      setIsSuccess(true);
    } catch {
      setError("An unexpected error occurred while updating your password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const getPasswordStrength = (pass: string) => {
    let score = 0;
    if (!pass) return 0;
    if (pass.length > 8) score += 25;
    if (pass.match(/[A-Z]/)) score += 25;
    if (pass.match(/[0-9]/)) score += 25;
    if (pass.match(/[^A-Za-z0-9]/)) score += 25;
    return score;
  };

  const strength = getPasswordStrength(password);

  const getStrengthColor = () => {
    if (strength === 0) return "bg-surface-muted";
    if (strength <= 25) return "bg-destructive";
    if (strength <= 50) return "bg-warning";
    if (strength <= 75) return "bg-info";
    return "bg-success";
  };

  if (isSuccess) {
    return (
      <Card className="border-border/50 shadow-sm bg-surface">
        <CardHeader className="space-y-4 text-center pb-8">
          <div className="flex justify-center">
            <div className="p-3 bg-success/10 text-success rounded-full">
              <CheckCircle2 className="w-8 h-8" />
            </div>
          </div>
          <div className="space-y-2">
            <CardTitle className="text-2xl">Password updated</CardTitle>
            <CardDescription className="text-base text-muted-foreground">
              Your password has been successfully updated. You can now use your new password to sign in.
            </CardDescription>
          </div>
        </CardHeader>
        <CardFooter>
          <Link
            href="/login"
            className={`${buttonVariants({ variant: "default" })} w-full`}
          >
            Proceed to login
          </Link>
        </CardFooter>
      </Card>
    );
  }

  const isSessionError =
    error.toLowerCase().includes("unauthorized") ||
    error.toLowerCase().includes("expired") ||
    error.toLowerCase().includes("session");

  return (
    <Card className="border-border/50 shadow-sm bg-surface">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl text-center">Reset your password</CardTitle>
        <CardDescription className="text-center">
          Choose a new secure password for your account
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          {error && (
            <div className="p-3 text-sm font-medium bg-destructive/10 text-destructive rounded-md text-center space-y-1">
              <p>{error}</p>
              {isSessionError && (
                <p className="pt-1">
                  <Link
                    href="/forgot-password"
                    className="underline text-xs text-destructive hover:opacity-85 font-semibold"
                  >
                    Request a new reset link
                  </Link>
                </p>
              )}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="password">New Password</Label>
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                disabled={isLoading}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setPasswordFocused(true)}
                onBlur={() => setPasswordFocused(false)}
                className="bg-background pr-10"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                <span className="sr-only">
                  {showPassword ? "Hide password" : "Show password"}
                </span>
              </button>
            </div>

            {/* Password Strength Indicator & Rules */}
            {passwordFocused && (
              <div className="space-y-2 pt-1">
                <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                  <div
                    className={`h-full transition-all duration-300 ${getStrengthColor()}`}
                    style={{ width: `${strength}%` }}
                  />
                </div>
                <ul className="text-xs space-y-1.5 text-muted-foreground">
                  <li
                    className={
                      password.length >= 8
                        ? "text-success flex items-center gap-1"
                        : "flex items-center gap-1"
                    }
                  >
                    <span className="w-1 h-1 rounded-full bg-current"></span> At least 8 characters
                  </li>
                  <li
                    className={
                      /[A-Z]/.test(password)
                        ? "text-success flex items-center gap-1"
                        : "flex items-center gap-1"
                    }
                  >
                    <span className="w-1 h-1 rounded-full bg-current"></span> One uppercase letter
                  </li>
                  <li
                    className={
                      /[0-9]/.test(password)
                        ? "text-success flex items-center gap-1"
                        : "flex items-center gap-1"
                    }
                  >
                    <span className="w-1 h-1 rounded-full bg-current"></span> One number
                  </li>
                  <li
                    className={
                      /[^A-Za-z0-9]/.test(password)
                        ? "text-success flex items-center gap-1"
                        : "flex items-center gap-1"
                    }
                  >
                    <span className="w-1 h-1 rounded-full bg-current"></span> One special character
                  </li>
                </ul>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm New Password</Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                required
                disabled={isLoading}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`bg-background pr-10 ${
                  confirmPassword && password !== confirmPassword
                    ? "border-destructive focus-visible:ring-destructive"
                    : ""
                }`}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                tabIndex={-1}
              >
                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                <span className="sr-only">
                  {showConfirmPassword ? "Hide password" : "Show password"}
                </span>
              </button>
            </div>
            {confirmPassword && password !== confirmPassword && (
              <p className="text-xs text-destructive">Passwords do not match.</p>
            )}
          </div>
        </CardContent>
        <CardFooter className="flex flex-col space-y-4">
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Updating password...
              </>
            ) : (
              "Update password"
            )}
          </Button>
          <div className="text-center text-sm text-muted-foreground">
            Remember your password?{" "}
            <Link href="/login" className="font-medium text-primary hover:underline">
              Sign in
            </Link>
          </div>
        </CardFooter>
      </form>
    </Card>
  );
}

