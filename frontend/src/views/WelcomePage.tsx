import { Mascot } from '../components/Mascot'

interface WelcomePageProps {
  onStart: () => void
}

/** Opening screen for the demo; "Let's start" opens the patient phone. */
export function WelcomePage({ onStart }: WelcomePageProps) {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center px-4 py-10 select-none">
      <div className="flex w-full max-w-2xl flex-col items-center rounded-[32px] border border-line bg-white px-8 py-12 shadow-sm sm:px-14">
        <div className="mb-6">
          <Mascot size={128} />
        </div>

        <h1 className="mb-8 flex w-full max-w-md flex-col font-bold tracking-tight">
          <span className="text-5xl text-ink sm:text-6xl">Welcome</span>
          <span className="mt-1 self-end text-3xl text-forest sm:text-4xl">to Care Circle</span>
        </h1>

        <button
          type="button"
          onClick={onStart}
          className="rounded-full bg-forest px-10 py-3.5 text-lg font-semibold text-white transition-colors duration-150 ease-out hover:bg-forest-deep active:scale-[0.98] sm:text-xl"
        >
          Let&apos;s start
        </button>
      </div>
    </div>
  )
}
