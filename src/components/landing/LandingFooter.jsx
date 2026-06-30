/** Site footer — dark five-column layout aligned with landing nav hashes */
export default function LandingFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="relative mt-auto border-t border-white/[0.08] bg-[#04040a]/82 text-zinc-400 backdrop-blur-md">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-purple-500/55 to-transparent shadow-[0_0_36px_rgba(168,85,247,0.35),0_0_80px_rgba(59,130,246,0.12)]"
        aria-hidden
      />

      <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-12 sm:px-6 md:px-12 md:pb-14 md:pt-16 lg:px-20">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-5 lg:gap-10 xl:gap-14">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1 lg:max-w-[16.5rem]">
            <a
              href="#landing-home"
              className="inline-flex items-center gap-2.5 rounded-lg outline-none ring-cyan-400/30 transition hover:opacity-95 focus-visible:ring-2"
            >
              <span
                className="text-2xl drop-shadow-[0_0_12px_rgba(168,85,247,0.45)]"
                aria-hidden
              >
                🎬
              </span>
              <span className="text-lg font-bold tracking-tight text-white sm:text-xl">
                <span className="bg-gradient-to-r from-cyan-300 to-sky-400 bg-clip-text text-transparent">
                  Movie
                </span>{' '}
                <span className="bg-gradient-to-r from-fuchsia-400 via-purple-500 to-pink-400 bg-clip-text text-transparent drop-shadow-[0_0_14px_rgba(192,132,252,0.35)]">
                  Galaxy
                </span>
              </span>
            </a>
            <p className="mt-4 text-sm leading-relaxed text-zinc-500">
              AI-powered movie recommendations that understand your mood.
            </p>
            <p className="mt-8 text-xs text-zinc-600">
              © {year} Movie Galaxy. All rights reserved.
            </p>
          </div>

          {/* Product */}
          <nav className="text-sm" aria-labelledby="footer-product">
            <h2 id="footer-product" className="font-semibold text-white">
              Product
            </h2>
            <ul className="mt-4 flex flex-col gap-3">
              <li>
                <a className="transition hover:text-white" href="#landing-features">
                  Features
                </a>
              </li>
              <li>
                <a className="transition hover:text-white" href="#landing-home">
                  AI Mode
                </a>
              </li>
              <li>
                <a className="transition hover:text-white" href="#landing-features">
                  Voice Search
                </a>
              </li>
              <li>
                <a className="transition hover:text-white" href="#landing-home">
                  Watchlist
                </a>
              </li>
            </ul>
          </nav>

          {/* Company */}
          <nav
            id="landing-about"
            className="scroll-mt-28 text-sm"
            aria-labelledby="footer-company"
          >
            <h2 id="footer-company" className="font-semibold text-white">
              Company
            </h2>
            <ul className="mt-4 flex flex-col gap-3">
              <li>
                <a className="transition hover:text-white" href="#landing-about">
                  About Us
                </a>
              </li>
              <li>
                <a className="transition hover:text-white" href="#">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a className="transition hover:text-white" href="#">
                  Terms of Service
                </a>
              </li>
              <li>
                <a className="transition hover:text-white" href="#">
                  Contact
                </a>
              </li>
            </ul>
          </nav>

          {/* Support */}
          <nav className="text-sm" aria-labelledby="footer-support">
            <h2 id="footer-support" className="font-semibold text-white">
              Support
            </h2>
            <ul className="mt-4 flex flex-col gap-3">
              <li>
                <a className="transition hover:text-white" href="#">
                  Help Center
                </a>
              </li>
              <li>
                <a className="transition hover:text-white" href="#">
                  FAQ
                </a>
              </li>
              <li>
                <a className="transition hover:text-white" href="#landing-feedback">
                  Feedback
                </a>
              </li>
              <li>
                <a className="transition hover:text-white" href="#">
                  Report Bug
                </a>
              </li>
            </ul>
          </nav>

          {/* Connect */}
          <div className="sm:col-span-2 lg:col-span-1">
            <h2 className="text-sm font-semibold text-white">Connect</h2>
            <ul className="mt-4 flex flex-wrap items-center gap-4">
              <li>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-zinc-500 transition hover:text-white"
                  aria-label="X (Twitter)"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
              </li>
              <li>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-zinc-500 transition hover:text-white"
                  aria-label="Instagram"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 7.378a4.622 4.622 0 100 9.244 4.622 4.622 0 000-9.244zm0 7.622a3 3 0 110-6 3 3 0 010 6zm6.406-10.845a1.08 1.08 0 11-2.16 0 1.08 1.08 0 012.16 0z" />
                  </svg>
                </a>
              </li>
              <li>
                <a
                  href="https://discord.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-zinc-500 transition hover:text-white"
                  aria-label="Discord"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                    <path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028 14.09 14.09 0 001.226-1.994.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03zM8.02 15.33c-1.182 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                  </svg>
                </a>
              </li>
              <li>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-zinc-500 transition hover:text-white"
                  aria-label="GitHub"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M12 2C6.477 2 2 6.577 2 12.253c0 4.527 2.865 8.369 6.839 9.723.5.097.682-.227.682-.494 0-.243-.009-1.047-.015-1.893-2.783.627-3.374-1.242-3.374-1.242-.457-1.191-1.116-1.508-1.116-1.508-.913-.642.069-.628.069-.628 1.008.074 1.538 1.056 1.538 1.056.896 1.567 2.352 1.114 2.924.849.089-.663.35-1.114.638-1.37-2.227-.26-4.57-1.138-4.57-5.061 0-1.118.392-2.034 1.034-2.748-.104-.26-.448-1.305.098-2.718 0 0 .845-.276 2.767 1.05A9.43 9.43 0 0112 6.87c.85.004 1.705.116 2.505.34 1.919-1.326 2.763-1.05 2.763-1.05.547 1.413.203 2.459.099 2.719.642.714 1.032 1.63 1.032 2.747 0 3.932-2.348 4.797-4.582 5.049.36.32.682.956.682 1.928 0 1.389-.015 2.511-.015 2.849 0 .27.178.596.684.493C21.138 20.617 24 16.776 24 12.253 24 6.577 19.523 2 12 2z"
                    />
                  </svg>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  )
}
