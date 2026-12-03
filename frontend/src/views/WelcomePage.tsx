import { Mascot } from '../components/Mascot'
import type { Role } from '../roles'
import { LangSwitch, useLang } from '../i18n'

interface WelcomePageProps {
  roles: { id: Role; label: string }[]
  onChoose: (role: Role) => void
}

/** Opening screen: the visitor says who they are, which opens that view. */
export function WelcomePage({ roles, onChoose }: WelcomePageProps) {
  const { t, dir } = useLang()
  return (
    <div dir={dir} className="flex min-h-screen w-full flex-col items-center justify-center px-4 py-10 select-none">
      <div className="flex w-full max-w-2xl flex-col items-center rounded-[32px] border border-line bg-white px-8 py-12 shadow-sm sm:px-14">
        <div className="mb-6 self-end">
          <LangSwitch />
        </div>
        <div className="mb-6">
          <Mascot size={128} />
        </div>

        <h1 className="mb-8 flex w-full max-w-md flex-col font-bold tracking-tight">
          <span className="text-5xl text-ink sm:text-6xl">{t('welcome1')}</span>
          <span className="mt-1 self-end text-3xl text-forest sm:text-4xl">{t('welcome2')}</span>
        </h1>

        <h2 id="who" className="mb-4 text-xl font-semibold text-ink">
          {t('who')}
        </h2>
        <div role="group" aria-labelledby="who" className="grid w-full gap-3 sm:grid-cols-3">
          {roles.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => onChoose(r.id)}
              className="rounded-2xl border-2 border-forest px-6 py-5 text-xl font-semibold text-forest transition-colors duration-150 ease-out hover:bg-forest hover:text-white active:scale-[0.98]"
            >
              {t(`role.${r.id}`)}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
