import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { Allergen, Dietary, Lang, MenuItem } from '../../data/types'
import { ALLERGENS, LANGS } from '../../data/constants'
import { Button, Chip, Sheet } from '../../components'
import { CHAT_KEYWORDS, pick, t, type StringKey } from '../../i18n/strings'
import { formatYen } from '../../lib/format'

type Intent = 'vegetarian' | 'no_pork' | 'no_alcohol' | 'popular' | 'allergens' | 'not_spicy' | 'halal'
const CHIPS: Intent[] = ['vegetarian', 'no_pork', 'no_alcohol', 'popular', 'allergens', 'not_spicy']

interface Msg {
  id: number
  from: 'bot' | 'user'
  text: string
  items?: MenuItem[]
  allergenPicker?: boolean
}

const hasAny = (text: string, words: readonly string[]) => words.some((w) => text.includes(w.toLowerCase()))

/** Allergens named in the text, in any of the four languages. */
function allergensIn(text: string): Allergen[] {
  return ALLERGENS.filter((a) => LANGS.some((l) => text.includes(t(l, `allergen.${a}`).toLowerCase().replace(/ \(.*\)$/, ''))) || (a === 'soba' && text.includes('buckwheat')))
}

function detectIntents(text: string): Intent[] {
  const found: Intent[] = []
  if (hasAny(text, CHAT_KEYWORDS.halal)) return ['halal']
  // "not spicy" must win over any plain keyword overlap
  if (hasAny(text, CHAT_KEYWORDS.not_spicy)) found.push('not_spicy')
  if (hasAny(text, CHAT_KEYWORDS.vegetarian)) found.push('vegetarian')
  if (hasAny(text, CHAT_KEYWORDS.no_pork)) found.push('no_pork')
  if (hasAny(text, CHAT_KEYWORDS.no_alcohol)) found.push('no_alcohol')
  if (hasAny(text, CHAT_KEYWORDS.popular)) found.push('popular')
  if (hasAny(text, CHAT_KEYWORDS.allergens)) found.push('allergens')
  return found
}

interface Props {
  lang: Lang
  menu: MenuItem[]
  qtyOf: (id: string) => number
  onAdd: (id: string) => void
}

export function Chatbot({ lang, menu, qtyOf, onAdd }: Props) {
  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [text, setText] = useState('')
  const seq = useRef(0)
  const endRef = useRef<HTMLDivElement>(null)
  const available = menu.filter((m) => !m.soldOut)

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: 'end' })
  }, [msgs, open])

  const push = (...ms: Omit<Msg, 'id'>[]) => setMsgs((xs) => [...xs, ...ms.map((m) => ({ ...m, id: ++seq.current }))])

  const respond = (raw: string, forced?: Intent) => {
    const q = raw.toLowerCase()
    const intents = forced ? [forced] : detectIntents(q)
    const avoid = allergensIn(q)

    if (intents.includes('halal')) {
      const items = available.filter((m) => m.dietary.includes('no_pork') && m.dietary.includes('no_alcohol'))
      return push({ from: 'bot', text: t(lang, 'chat.reply.halal'), items })
    }
    if (avoid.length > 0 && !forced) {
      const items = available.filter((m) => !avoid.some((a) => m.allergens.includes(a)))
      const label = avoid.map((a) => t(lang, `allergen.${a}`)).join(', ')
      return push({ from: 'bot', text: t(lang, 'chat.reply.allergenFree', { allergen: label }), items })
    }
    const specific = intents.filter((i) => i !== 'allergens')
    if (specific.length > 0) {
      const diet = specific.filter((i): i is Dietary => i === 'vegetarian' || i === 'no_pork' || i === 'no_alcohol')
      let items = available.filter((m) => diet.every((d) => m.dietary.includes(d)))
      if (specific.includes('popular')) items = items.filter((m) => m.popular)
      if (specific.includes('not_spicy')) items = items.filter((m) => !m.spicy)
      const head = specific.length === 1 && specific[0] === 'not_spicy' ? t(lang, 'chat.reply.notSpicy') : t(lang, 'chat.reply.found')
      return push({ from: 'bot', text: items.length ? head : t(lang, 'chat.reply.none'), items: items.length ? items : undefined })
    }
    if (intents.includes('allergens')) {
      return push({ from: 'bot', text: t(lang, 'chat.reply.allergens'), allergenPicker: true })
    }
    push({ from: 'bot', text: t(lang, 'chat.reply.fallback') })
  }

  const ask = (label: string, intent?: Intent) => {
    push({ from: 'user', text: label })
    respond(label, intent)
  }
  const pickAllergen = (a: Allergen) => {
    const label = t(lang, `allergen.${a}`)
    push({ from: 'user', text: label })
    const items = available.filter((m) => !m.allergens.includes(a))
    push({ from: 'bot', text: t(lang, 'chat.reply.allergenFree', { allergen: label }), items })
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const v = text.trim()
    if (!v) return
    setText('')
    ask(v)
  }

  return (
    <>
      <button type="button" className="cust-fab" onClick={() => setOpen(true)} aria-label={t(lang, 'chat.open')}>
        <span aria-hidden="true">💬</span>
        <span className="cust-fab__label">{t(lang, 'chat.open')}</span>
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={t(lang, 'chat.title')}>
        <div className="cust-chat" role="log" aria-live="polite">
          <div className="cust-msg cust-msg--bot">{t(lang, 'chat.welcome')}</div>
          {msgs.map((m) => (
            <div key={m.id} className={`cust-msg cust-msg--${m.from}`}>
              <span className="cust-pre">{m.text}</span>
              {m.allergenPicker && (
                <div className="cust-filters__row cust-filters__row--wrap cust-mt">
                  {ALLERGENS.map((a) => (
                    <Chip key={a} onClick={() => pickAllergen(a)}>{t(lang, `allergen.${a}`)}</Chip>
                  ))}
                </div>
              )}
              {m.items && (
                <ul className="cust-mini">
                  {m.items.map((it) => (
                    <li key={it.id} className="cust-mini__item">
                      <span aria-hidden="true">{it.emoji}</span>
                      <span className="cust-mini__name">
                        {pick(it.name, lang)}
                        <span className="muted xs cust-block">{formatYen(it.priceJPY)}</span>
                      </span>
                      <Button variant="secondary" onClick={() => onAdd(it.id)}>
                        {t(lang, 'chat.add')}{qtyOf(it.id) > 0 ? ` (${qtyOf(it.id)})` : ''}
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          <div ref={endRef} />
        </div>
        <div className="cust-filters__row cust-filters__row--wrap cust-mb">
          {CHIPS.map((c) => {
            const key = `chat.chip.${c}` as StringKey
            return <Chip key={c} onClick={() => ask(t(lang, key), c)}>{t(lang, key)}</Chip>
          })}
        </div>
        <form className="cust-chat__form" onSubmit={submit}>
          <label className="sr-only" htmlFor="cust-chat-input">{t(lang, 'chat.placeholder')}</label>
          <input id="cust-chat-input" type="text" value={text} placeholder={t(lang, 'chat.placeholder')} onChange={(e) => setText(e.target.value)} />
          <Button type="submit">{t(lang, 'chat.send')}</Button>
        </form>
        <p className="muted xs cust-mt">{t(lang, 'chat.disclaimer')}</p>
      </Sheet>
    </>
  )
}
