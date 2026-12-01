'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { useForm } from 'react-hook-form';
import { AuthLayout } from '@/components/auth-layout';
import { useLoginMutation } from '@/features/auth/auth-hooks';
import { LoginInput, loginSchema } from '@/features/auth/auth-schemas';
import { ApiClientError } from '@/lib/api-client';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const registered = searchParams.get('registered') === '1';
  const [showPassword, setShowPassword] = useState(false);
  const loginMutation = useLoginMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginInput) => {
    try {
      await loginMutation.mutateAsync(data);
      router.push('/dashboard');
    } catch {
      // handled via loginMutation.error
    }
  };

  const errorMessage =
    loginMutation.error instanceof ApiClientError
      ? loginMutation.error.message
      : loginMutation.error
        ? 'Unable to sign in. Please try again.'
        : null;

  return (
    <AuthLayout
      illustrationSrc="/illustrations/sign-in.jpg"
      illustrationAlt="Professional seated in a chair working on a laptop"
      title="Welcome back"
      subtitle="Sign in to manage your tasks"
    >
      {registered && (
        <div
          role="status"
          className="mb-4 rounded-[10px] border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-sm text-[#15803D]"
        >
          Account created. Sign in with your new credentials.
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mb-4 rounded-[10px] border border-[#FECACA] bg-[var(--destructive-soft)] p-3 text-sm text-[var(--destructive)]"
        >
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="email"
            className="block text-[13px] font-medium text-[var(--text)]"
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            {...register('email')}
            className="mt-1.5 h-11 w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm text-[var(--text)] placeholder:text-[var(--muted)]"
          />
          {errors.email && (
            <p className="mt-1 text-xs text-[var(--destructive)]">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-[13px] font-medium text-[var(--text)]"
          >
            Password
          </label>
          <div className="relative mt-1.5">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              {...register('password')}
              className="h-11 w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] pl-3.5 pr-11 text-sm text-[var(--text)] placeholder:text-[var(--muted)]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-[var(--muted)] hover:bg-[var(--workspace)] hover:text-[var(--text)]"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-[var(--destructive)]">
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loginMutation.isPending}
          className="h-11 w-full rounded-[10px] bg-[var(--primary)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)] disabled:opacity-60"
        >
          {loginMutation.isPending ? 'Signing in...' : 'Sign in'}
        </button>

        <Link
          href="/register"
          className="flex h-11 w-full items-center justify-center rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--workspace)]"
        >
          Create an account
        </Link>
      </form>
    </AuthLayout>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
