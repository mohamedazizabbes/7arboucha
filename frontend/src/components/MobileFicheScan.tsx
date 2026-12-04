import { useEffect, useState } from 'react'
import { Camera } from 'lucide-react'
import { useLang } from '../i18n'
import { mobileScanState, uploadMobileScan } from '../lib/ocr'

type Status = 'checking' | 'ready' | 'uploading' | 'processing' | 'done' | 'expired' | 'failed'

export function MobileFicheScan({ sessionId }: { sessionId: string }) {
  const { t, dir } = useLang()
  const [status, setStatus] = useState<Status>('checking')
  const [photo, setPhoto] = useState<File | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (status !== 'checking' && status !== 'processing') return
    let active = true
    const poll = async () => {
      try {
        const session = await mobileScanState(sessionId)
        if (!active) return
        if (session.status === 'waiting') setStatus('ready')
        else if (session.status === 'processing') setStatus('processing')
        else if (session.status === 'ready') setStatus('done')
        else {
          setError(session.error ?? 'The computer could not read this photo. Ask the doctor to start a new scan.')
          setStatus('failed')
        }
      } catch {
        if (active) {
          setError(t('mobileScan.connection'))
        }
      }
    }
    void poll()
    const timer = window.setInterval(() => void poll(), 1500)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [sessionId, status, t])

  const send = async () => {
    if (!photo) return
    setError('')
    setStatus('uploading')
    try {
      await uploadMobileScan(sessionId, photo)
      setStatus('processing')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The photo could not be sent.')
      setStatus('ready')
    }
  }

  const canTakePhoto = status === 'ready' || status === 'uploading'
  return (
    <main dir={dir} className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center gap-5 bg-page p-5 text-ink">
      <div>
        <h1 className="text-3xl font-bold">{t('mobileScan.title')}</h1>
        <p className="mt-3 text-lg leading-relaxed text-muted">{t('mobileScan.instruction')}</p>
      </div>

      {canTakePhoto && !photo && (
        <label className="flex min-h-20 cursor-pointer items-center justify-center gap-3 rounded-2xl bg-forest px-5 py-4 text-xl font-bold text-white">
          <Camera size={28} aria-hidden />
          {t('mobileScan.takePhoto')}
          <input
            type="file"
            accept="image/jpeg,image/png"
            capture="environment"
            className="sr-only"
            onChange={(event) => {
              setPhoto(event.target.files?.[0] ?? null)
              event.target.value = ''
            }}
          />
        </label>
      )}

      {photo && status === 'ready' && (
        <div>
          <p className="mb-3 break-all rounded-xl bg-white p-3 text-sm text-muted">{photo.name}</p>
          <div className="grid grid-cols-2 gap-3">
          <button onClick={() => setPhoto(null)} className="rounded-2xl border-2 border-forest px-3 py-4 text-lg font-bold text-forest">
            {t('mobileScan.retake')}
          </button>
          <button onClick={() => void send()} className="rounded-2xl bg-forest px-3 py-4 text-lg font-bold text-white">
            {t('mobileScan.send')}
          </button>
          </div>
        </div>
      )}

      {status === 'uploading' && <p role="status" className="text-center text-lg">{t('mobileScan.uploading')}</p>}
      {status === 'processing' && <p role="status" className="rounded-2xl bg-white p-5 text-center text-lg">{t('mobileScan.processing')}</p>}
      {status === 'done' && <p role="status" className="rounded-2xl bg-ok-soft p-5 text-center text-lg font-semibold">{t('mobileScan.done')}</p>}
      {status === 'checking' && <p role="status" className="text-center text-lg">{t('mobileScan.checking')}</p>}
      {status === 'expired' && <p role="alert" className="text-center text-lg text-alert">{error || t('mobileScan.expired')}</p>}
      {status === 'failed' && <p role="alert" className="text-center text-lg text-alert">{error}</p>}
      {error && status !== 'expired' && status !== 'failed' && <p role="alert" className="text-sm text-alert">{error}</p>}
    </main>
  )
}
