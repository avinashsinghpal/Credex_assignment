import Link from "next/link";

export function LandingFooter() {
  return (
    <footer className="relative overflow-hidden bg-black text-white">
      {/* Subtle CSS gradient glow behind footer CTA */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-72 max-w-3xl rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,161,255,0.2),rgba(22,205,199,0.08)_45%,transparent_75%)] blur-2xl"
      />

      <div className="relative mx-auto max-w-7xl px-6 py-24 text-center md:py-32">
        <h2 className="mx-auto max-w-3xl text-balance text-4xl font-bold tracking-tight md:text-5xl">
          Find out what your LLM bill could be.
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-neutral-400">
          Run a deterministic cost audit in 30 seconds. No login, no API keys required.
        </p>
        <div className="mt-8 flex justify-center">
          <Link
            href="/analyze"
            className="inline-flex items-center justify-center rounded-full bg-white px-8 py-4 text-lg font-bold text-black transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white motion-reduce:hover:scale-100"
          >
            Analyze my LLM bill
          </Link>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-neutral-400 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} TokenTrim. Meterline is a fictional company created
            for this assignment.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/analyze" className="hover:text-white">
              Cost Calculator
            </Link>
            <a
              href="https://github.com/avinashsinghpal/Credex_assignment"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white"
            >
              GitHub
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
