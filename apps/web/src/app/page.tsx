import Link from 'next/link';
import { LandingCtaAndFooter } from '@/components/landing/landing-cta-footer';
import { LandingFeatures } from '@/components/landing/landing-features';
import { LandingHeader } from '@/components/landing/landing-header';
import { LandingHowItWorks } from '@/components/landing/landing-how-it-works';
import { LandingProductPreview } from '@/components/landing/landing-product-preview';

export default function HomePage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[var(--workspace)] text-[var(--text)]">
      <LandingHeader />

      <main id="main-content">
        <section
          aria-labelledby="hero-heading"
          className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20"
        >
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <p className="inline-flex items-center rounded-full bg-[var(--primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--primary)]">
                Your personal productivity space
              </p>

              <h1
                id="hero-heading"
                className="mt-4 text-4xl font-bold tracking-tight text-[var(--text)] sm:text-5xl"
              >
                Less chaos.
                <span className="block text-[var(--primary)]">
                  More progress.
                </span>
              </h1>

              <p className="mt-4 text-base leading-relaxed text-[var(--muted)] sm:text-lg">
                Organize your tasks, track deadlines, and turn everyday plans
                into meaningful progress — all in one simple workspace.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/register"
                  className="inline-flex h-11 items-center rounded-[10px] bg-[var(--primary)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                >
                  Get started free
                </Link>
                <Link
                  href="/login"
                  className="inline-flex h-11 items-center rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-5 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--workspace)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                >
                  Sign in
                </Link>
              </div>

              <p className="mt-4 text-xs text-[var(--muted)]">
                Simple setup. Your own personal workspace.
              </p>
            </div>

            <div className="lg:col-span-7">
              <LandingProductPreview />
            </div>
          </div>
        </section>

        <LandingFeatures />
        <LandingHowItWorks />
      </main>

      <LandingCtaAndFooter />
    </div>
  );
}
