interface WelcomePageProps {
  onStart: () => void
}

/** Welcome page from the ui-alternative branch, in the green theme. */
export function WelcomePage({ onStart }: WelcomePageProps) {
  const STATUS_TEXT = 'Care AI is ready · Calm Health Companion'

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center px-4 py-10 select-none">
      <div className="flex w-full max-w-2xl flex-col items-center rounded-[32px] border border-white bg-white/90 px-8 py-12 shadow-[0_18px_45px_rgba(47,93,70,0.12)] backdrop-blur-md sm:px-14">
        <div className="mb-8 flex flex-col items-center">
          <div className="care-ai-orb mb-4 flex h-24 w-24 items-center justify-center gap-3.5 rounded-full">
            <span className="h-4 w-2 rounded-full bg-white" />
            <span className="h-4 w-2 rounded-full bg-white" />
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-1.5 text-xs font-semibold text-forest shadow-xs sm:text-sm">
            <span className="h-2 w-2 rounded-full bg-ok" />
            {STATUS_TEXT}
          </span>
        </div>

        <div className="mb-8 flex w-full max-w-md flex-col">
          <h1 className="text-5xl font-bold tracking-tight text-ink sm:text-6xl">Welcome!</h1>
          <p className="mt-1 self-end bg-gradient-to-r from-forest to-teal bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
            to Care Circle
          </p>
        </div>

        <div className="mb-9 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold sm:text-sm">
          <span className="rounded-full bg-mint px-3.5 py-1.5 text-forest-deep">🫧 Calm &amp; Gentle Guidance</span>
          <span className="rounded-full bg-ok-soft px-3.5 py-1.5 text-forest-deep">💊 Medication &amp; Injection Care</span>
          <span className="rounded-full bg-warn-soft px-3.5 py-1.5 text-warn">📊 Glucose &amp; Blood Pressure</span>
        </div>

        <button
          type="button"
          onClick={onStart}
          className="rounded-full bg-forest px-10 py-3.5 text-lg font-semibold text-white shadow-[0_10px_24px_rgba(47,93,70,0.3)] transition duration-200 hover:scale-105 hover:bg-forest-deep active:scale-95 sm:text-xl"
        >
          let&apos;s start
        </button>
      </div>
    </div>
  )
}
