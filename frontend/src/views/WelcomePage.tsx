interface WelcomePageProps {
  onStart: () => void
}

export function WelcomePage({ onStart }: WelcomePageProps) {
  // Adjustable labels and status text for the Welcome Screen
  const STATUS_TEXT = 'Care AI is ready · Calm Health Companion'
  const PRIMARY_BUTTON_COLOR = '#4f6df5'

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center px-4 py-10 select-none">
      {/* Frosted White Pastel Card (matching the First Care AI UI) */}
      <div className="flex w-full max-w-2xl flex-col items-center rounded-[32px] border border-white bg-white/90 px-8 py-12 shadow-[0_18px_45px_rgba(105,125,165,0.12)] backdrop-blur-md sm:px-14">
        
        {/* Glowing Care AI Orb with friendly white eyes */}
        <div className="mb-8 flex flex-col items-center">
          <div className="care-ai-orb mb-4 flex h-24 w-24 items-center justify-center gap-3.5 rounded-full">
            <span className="h-4 w-2 rounded-full bg-white" />
            <span className="h-4 w-2 rounded-full bg-white" />
          </div>

          {/* White Status Pill */}
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-1.5 text-xs font-semibold text-forest shadow-xs sm:text-sm">
            <span className="h-2 w-2 rounded-full bg-ok" />
            {STATUS_TEXT}
          </span>
        </div>

        {/* Staggered "Welcome! / to Care Circle" Typography from your Welcome Frame */}
        <div className="mb-8 flex w-full max-w-md flex-col">
          <h1 className="text-5xl font-bold tracking-tight text-ink sm:text-6xl">
            Welcome!
          </h1>
          <p className="mt-1 self-end bg-gradient-to-r from-[#4f6df5] to-[#7c5cfa] bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
            to Care Circle
          </p>
        </div>

        {/* Soft Pastel Feature Pills from the First Care AI Version */}
        <div className="mb-9 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold sm:text-sm">
          <span className="rounded-full bg-[#dcebff] px-3.5 py-1.5 text-[#1e3a8a]">
            🫧 Calm &amp; Gentle Guidance
          </span>
          <span className="rounded-full bg-[#dcf5e7] px-3.5 py-1.5 text-[#14532d]">
            💊 Medication &amp; Injection Care
          </span>
          <span className="rounded-full bg-[#eae4fc] px-3.5 py-1.5 text-[#3b0764]">
            📊 Glucose &amp; Blood Pressure
          </span>
        </div>

        {/* "let's start" Pill Button -> Navigates directly to the Patient Page */}
        <button
          type="button"
          onClick={onStart}
          style={{ backgroundColor: PRIMARY_BUTTON_COLOR }}
          className="rounded-full px-10 py-3.5 text-lg font-semibold text-white shadow-[0_10px_24px_rgba(79,109,245,0.3)] transition duration-200 hover:scale-105 hover:brightness-105 active:scale-95 sm:text-xl"
        >
          let&apos;s start
        </button>
      </div>
    </div>
  )
}