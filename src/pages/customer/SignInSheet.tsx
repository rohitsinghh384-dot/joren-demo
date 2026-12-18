import { useState, type FormEvent } from 'react'
import type { Lang } from '../../data/types'
import { Button, Modal, Sheet } from '../../components'
import { signUpEmail, signUpLine, setSession } from '../../store/store'
import { t } from '../../i18n/strings'

interface Props {
  open: boolean
  onClose: () => void
  lang: Lang
  /** Called after sign-up or guest choice. customerId is null for guests. */
  onDone: (customerId: string | null) => void
}

function LineIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M12 3C6.5 3 2 6.6 2 11c0 2.5 1.4 4.7 3.7 6.2-.2.7-.7 2.4-.8 2.8 0 0-.1.3.1.4.2.1.4 0 .4 0 .6-.1 3.3-2.1 3.9-2.5.9.2 1.8.3 2.7.3 5.5 0 10-3.6 10-8S17.5 3 12 3z"
      />
    </svg>
  )
}

export function SignInSheet({ open, onClose, lang, onDone }: Props) {
  const [mode, setMode] = useState<'choose' | 'email'>('choose')
  const [lineOpen, setLineOpen] = useState(false)
  const [privacyOpen, setPrivacyOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [consent, setConsent] = useState(false)

  const close = () => {
    setMode('choose')
    onClose()
  }
  const finish = (id: string | null) => {
    setMode('choose')
    setLineOpen(false)
    onDone(id)
  }
  const allowLine = () => finish(signUpLine(lang).id)
  const submitEmail = (e: FormEvent) => {
    e.preventDefault()
    finish(signUpEmail({ name: name || undefined, email, consent, language: lang }).id)
  }
  const guest = () => {
    setSession({ customerId: null, guest: true })
    finish(null)
  }

  return (
    <>
      <Sheet open={open} onClose={close} title={t(lang, 'signin.title')}>
        <p className="muted small cust-mb">{t(lang, 'signin.sub')}</p>
        {mode === 'choose' ? (
          <div className="stack">
            <button type="button" className="cust-line-btn" onClick={() => setLineOpen(true)}>
              <LineIcon />
              {t(lang, 'signin.line')}
            </button>
            <Button variant="secondary" block onClick={() => setMode('email')}>{t(lang, 'signin.email')}</Button>
            <button type="button" className="cust-linkbtn cust-linkbtn--center" onClick={guest}>{t(lang, 'signin.guest')}</button>
            <p className="muted xs cust-center">{t(lang, 'signin.guestNote')}</p>
          </div>
        ) : (
          <form className="stack" onSubmit={submitEmail}>
            <label className="cust-field">
              <span>{t(lang, 'signin.emailLabel')}</span>
              <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <label className="cust-field">
              <span>{t(lang, 'signin.nameLabel')}</span>
              <input type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="cust-reward">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              <span>
                {t(lang, 'signin.consent')}
                <span className="muted small cust-block">{t(lang, 'signin.consentHint')}</span>
              </span>
            </label>
            <button type="button" className="cust-linkbtn" onClick={() => setPrivacyOpen(true)}>{t(lang, 'signin.privacyLink')}</button>
            <Button type="submit" block>{t(lang, 'signin.submit')}</Button>
            <Button variant="ghost" block onClick={() => setMode('choose')}>{t(lang, 'common.back')}</Button>
          </form>
        )}
      </Sheet>

      <Modal open={open && lineOpen} onClose={() => setLineOpen(false)} title={t(lang, 'line.title')}>
        <ul className="cust-perms">
          <li>{t(lang, 'line.perm.name')}</li>
          <li>{t(lang, 'line.perm.friend')}</li>
        </ul>
        <p className="muted xs cust-mb">{t(lang, 'line.note')}</p>
        <div className="cust-sheet-actions">
          <Button variant="secondary" onClick={() => setLineOpen(false)}>{t(lang, 'line.deny')}</Button>
          <button type="button" className="cust-line-btn cust-line-btn--sm" onClick={allowLine}>{t(lang, 'line.allow')}</button>
        </div>
      </Modal>

      <Modal open={open && privacyOpen} onClose={() => setPrivacyOpen(false)} title={t(lang, 'privacy.title')}>
        <div className="stack">
          <p>{t(lang, 'privacy.p1')}</p>
          <p>{t(lang, 'privacy.p2')}</p>
          <p>{t(lang, 'privacy.p3')}</p>
          <p>{t(lang, 'privacy.p4')}</p>
          <Button block onClick={() => setPrivacyOpen(false)}>{t(lang, 'privacy.close')}</Button>
        </div>
      </Modal>
    </>
  )
}
