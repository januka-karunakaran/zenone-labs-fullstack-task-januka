'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { AuthLayout } from '@/components/auth-layout';
import { useRegisterMutation } from '@/features/auth/auth-hooks';
import { RegisterInput, registerSchema } from '@/features/auth/auth-schemas';
import { ApiClientError } from '@/lib/api-client';

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const registerMutation = useRegisterMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterInput) => {
    try {
      await registerMutation.mutateAsync(data);
      router.push('/login?registered=1');
    } catch {
      // handled via registerMutation.error
    }
  };

  const errorMessage =
    registerMutation.error instanceof ApiClientError
      ? registerMutation.error.message
      : registerMutation.error
        ? 'Unable to create account. Please try again.'
        : null;

  return (
    <AuthLayout
      illustrationSrc="/illustrations/sign-up.jpg"
      illustrationAlt="Professional standing beside a productivity checklist board"
      title="Create your account"
      subtitle="Start your productive journey"
    >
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
            htmlFor="name"
            className="block text-[13px] font-medium text-[var(--text)]"
          >
            Full name
          </label>
          <input
            id="name"
            type="text"
            autoComplete="name"
            placeholder="Januka Karunakaran"
            {...register('name')}
            className="mt-1.5 h-11 w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm text-[var(--text)] placeholder:text-[var(--muted)]"
          />
          {errors.name && (
            <p className="mt-1 text-xs text-[var(--destructive)]">
              {errors.name.message}
            </p>
          )}
        </div>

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
              autoComplete="new-password"
              placeholder="Minimum 12 characters"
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
          <p className="mt-1 text-xs text-[var(--muted)]">
            Use 12–128 characters. Leading and trailing spaces are preserved.
          </p>
          {errors.password && (
            <p className="mt-1 text-xs text-[var(--destructive)]">
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={registerMutation.isPending}
          className="h-11 w-full rounded-[10px] bg-[var(--primary)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)] disabled:opacity-60"
        >
          {registerMutation.isPending ? 'Creating account...' : 'Create account'}
        </button>

        <p className="pt-1 text-center text-sm text-[var(--muted)]">
          Already have an account?{' '}
          <Link href="/login" className="font-medium text-[var(--primary)] hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
