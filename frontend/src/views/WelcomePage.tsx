import { useState } from 'react'
import type { FormEvent } from 'react'
import { Mascot } from '../components/Mascot'
import { matchDoctor } from '../data/mock'
import type { Profile, Role } from '../roles'
import { LangSwitch, useLang, type Key } from '../i18n'

interface WelcomePageProps {
  roles: { id: Role; label: string }[]
  onDone: (profile: Profile) => void
}

const DETAILS: Partial<Record<Role, { label: Key; options: Key[] }>> = {
  family: { label: 'relation', options: ['rel.daughter', 'rel.spouse', 'rel.other'] },
}

/** Opening screen: the visitor picks who they are, gives a name, then gets only that view. */
export function WelcomePage({ roles, onDone }: WelcomePageProps) {
  const { t, dir } = useLang()
  const [role, setRole] = useState<Role | null>(null)
  const [name, setName] = useState('')
  const [detail, setDetail] = useState<Key | ''>('')
  const [age, setAge] = useState('')
  const [doctorName, setDoctorName] = useState('')
  const extra = role ? DETAILS[role] : undefined
  const isDoctor = role === 'doctor'
  const twoWords = (s: string) => s.trim().split(/\s+/).length >= 2
  const ready =
    name.trim() !== '' &&
    (!isDoctor || twoWords(name)) &&
    (role !== 'patient' || (Number(age) > 0 && Number(age) <= 120 && twoWords(doctorName)))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!role || !ready) return
    if (isDoctor) {
      const me = matchDoctor(name)
      const full = name.trim().replace(/^dr\.?\s*/i, '')
      return onDone({ role, name: `Dr. ${full}`, detail: me?.specialty ?? (detail || 'spec.endo'), doctorId: me?.id })
    }
    onDone({
      role,
      name: name.trim(),
      detail: extra ? detail || extra.options[0] : undefined,
      age: role === 'patient' ? Number(age) : undefined,
      doctorId: role === 'patient' ? matchDoctor(doctorName)?.id : undefined,
      doctorName: role === 'patient' ? doctorName.trim() : undefined,
    })
  }

  return (
    <div dir={dir} className="flex min-h-screen w-full flex-col items-center justify-center px-4 py-10">
      <div className="flex w-full max-w-2xl flex-col items-center rounded-[32px] border border-line bg-white px-8 py-12 shadow-sm sm:px-14">
        <div className="mb-6 self-end">
          <LangSwitch />
        </div>
        <div className="mb-6">
          <Mascot size={role ? 88 : 128} />
        </div>

        {!role ? (
          <>
            <h1 className="mb-8 flex w-full max-w-md flex-col font-bold tracking-tight select-none">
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
                  onClick={() => setRole(r.id)}
                  className="rounded-2xl border-2 border-forest px-6 py-5 text-xl font-semibold text-forest transition-colors duration-150 ease-out hover:bg-forest hover:text-white active:scale-[0.98]"
                >
                  {t(`role.${r.id}`)}
                </button>
              ))}
            </div>
          </>
        ) : (
          <form onSubmit={submit} className="flex w-full max-w-md flex-col gap-4">
            <h1 className="text-3xl font-bold text-ink">{t(`role.${role}`)}</h1>
            {(
            <label className="flex flex-col gap-1.5 text-sm font-semibold text-ink">
              {t(isDoctor ? 'fullName' : 'yourName')}
              <input
                autoFocus
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={40}
                autoComplete="name"
                className="rounded-xl border-2 border-line px-4 py-3 text-lg font-normal focus:border-forest focus:outline-none"
              />
            </label>
            )}
            {role === 'patient' && (
              <label className="flex flex-col gap-1.5 text-sm font-semibold text-ink">
                {t('age')}
                <input
                  required
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={3}
                  value={age}
                  onChange={(e) => setAge(e.target.value.replace(/\D/g, '').slice(0, 3))}
                  className="w-32 rounded-xl border-2 border-line px-4 py-3 text-lg font-normal focus:border-forest focus:outline-none"
                />
              </label>
            )}
            {role === 'patient' && (
              <label className="flex flex-col gap-1.5 text-sm font-semibold text-ink">
                {t('doctorFull')}
                <input
                  required
                  list="demo-doctors"
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  maxLength={50}
                  className="rounded-xl border-2 border-line px-4 py-3 text-lg font-normal focus:border-forest focus:outline-none"
                />
                <datalist id="demo-doctors">
                  <option value="Sami Trabelsi" />
                  <option value="Leila Mejri" />
                </datalist>
              </label>
            )}
            {isDoctor && (
              <label className="flex flex-col gap-1.5 text-sm font-semibold text-ink">
                {t('specialty')}
                <select
                  value={detail || 'spec.endo'}
                  onChange={(e) => setDetail(e.target.value as Key)}
                  className="rounded-xl border-2 border-line bg-white px-4 py-3 text-lg font-normal focus:border-forest focus:outline-none"
                >
                  {(['spec.endo', 'spec.gp', 'spec.obgyn', 'spec.nurse'] as Key[]).map((o) => (
                    <option key={o} value={o}>
                      {t(o)}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {extra && (
              <label className="flex flex-col gap-1.5 text-sm font-semibold text-ink">
                {t(extra.label)}
                <select
                  value={detail || extra.options[0]}
                  onChange={(e) => setDetail(e.target.value as Key)}
                  className="rounded-xl border-2 border-line bg-white px-4 py-3 text-lg font-normal focus:border-forest focus:outline-none"
                >
                  {extra.options.map((o) => (
                    <option key={o} value={o}>
                      {t(o)}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <p className="text-sm text-muted">{t('demoNote')}</p>
            <div className="mt-2 flex gap-3">
              <button
                type="button"
                onClick={() => setRole(null)}
                className="rounded-2xl border-2 border-line px-5 py-3 font-semibold text-muted hover:border-forest hover:text-forest"
              >
                {t('back')}
              </button>
              <button
                type="submit"
                disabled={!ready}
                className="flex-1 rounded-2xl bg-forest px-5 py-3 text-lg font-semibold text-white disabled:opacity-40"
              >
                {t('continue')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
