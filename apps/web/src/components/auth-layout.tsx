import Image from 'next/image';
import { ReactNode } from 'react';
import { BrandMark } from './brand-mark';

interface AuthLayoutProps {
  illustrationSrc: string;
  illustrationAlt: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthLayout({
  illustrationSrc,
  illustrationAlt,
  title,
  subtitle,
  children,
}: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--auth-background)] p-4 sm:p-6">
      <main
        id="main-content"
        className="grid w-full max-w-[1080px] grid-cols-1 overflow-hidden rounded-[20px] bg-[var(--surface)] shadow-lg md:grid-cols-2"
      >
        <div className="hidden flex-col items-center justify-center bg-[var(--primary-soft)] p-8 md:flex">
          <div className="relative w-full max-w-[380px] overflow-hidden rounded-2xl">
            <Image
              src={illustrationSrc}
              alt={illustrationAlt}
              width={480}
              height={480}
              priority
              className="h-auto w-full object-contain"
            />
          </div>
          <p className="mt-4 text-center text-sm font-medium text-[var(--muted)]">
            Make progress. Every day.
          </p>
        </div>

        <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
          <div className="mx-auto w-full max-w-[420px]">
            <BrandMark compact />
            <h1 className="mt-6 text-2xl font-bold tracking-tight text-[var(--text)] sm:text-[28px]">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-[var(--muted)]">{subtitle}</p>
            <div className="mt-6">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
