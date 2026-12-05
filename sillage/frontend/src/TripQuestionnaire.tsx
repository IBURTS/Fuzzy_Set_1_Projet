import { useState } from 'react'
import { tripQuestions } from './data/tripQuestions'
import type { RecommendationRequest, QuestionnaireAnswer } from './types/recommendation'

type TripAnswers = RecommendationRequest['trip']
type Budget = { preferred: number; maximum: number; currency: string }

interface Props {
  initialAnswers: TripAnswers
  onComplete: (answers: TripAnswers) => void
}

const isBudget = (value: QuestionnaireAnswer | undefined): value is Budget =>
  typeof value === 'object' && value !== null && !Array.isArray(value) &&
  'preferred' in value && 'maximum' in value && 'currency' in value

export default function TripQuestionnaire({ initialAnswers, onComplete }: Props) {
  const [index, setIndex] = useState(0)
  const [draft, setDraft] = useState<TripAnswers>(() => ({ ...initialAnswers }))
  const [budgetDraft, setBudgetDraft] = useState<{ preferred: string; maximum: string; currency: string }>(() => {
    const budget = initialAnswers['t18']
    return isBudget(budget)
      ? { preferred: String(budget.preferred), maximum: String(budget.maximum), currency: budget.currency }
      : { preferred: '', maximum: '', currency: 'CHF' }
  })
  const [error, setError] = useState('')

  const item = tripQuestions[index]
  const answer = draft[item.id]
  const numeric = typeof answer === 'number' ? answer : item.type === 'scale_7' ? 4 : 50

  function update(value: QuestionnaireAnswer) {
    setDraft(previous => ({ ...previous, [item.id]: value }))
    setError('')
  }

  function toggle(option: string) {
    const previous = Array.isArray(answer) ? answer : []
    const exclusive = ['None', 'No preference', 'No specific preference / Surprise me']
    if (exclusive.includes(option)) {
      update(previous.includes(option) ? [] : [option])
    } else {
      const withoutExclusive = previous.filter(x => !exclusive.includes(x))
      update(withoutExclusive.includes(option)
        ? withoutExclusive.filter(x => x !== option)
        : [...withoutExclusive, option])
    }
  }

  function next() {
    let value: QuestionnaireAnswer | undefined = draft[item.id]
    if (item.type === 'scale_7' || item.type === 'slider_100') value = numeric
    if (item.type === 'budget') {
      const preferred = Number(budgetDraft.preferred)
      const maximum = Number(budgetDraft.maximum)
      if (!budgetDraft.preferred || !budgetDraft.maximum || !Number.isFinite(preferred) ||
          !Number.isFinite(maximum) || preferred < 0 || maximum <= 0 || preferred > maximum) {
        setError('Enter a valid preferred budget and a maximum budget at least as large.')
        return
      }
      value = { preferred, maximum, currency: budgetDraft.currency }
    }
    if (value === undefined || (Array.isArray(value) && value.length === 0) || value === '') {
      setError('Please select an answer before continuing.')
      return
    }
    const updated = { ...draft, [item.id]: value }
    setDraft(updated)
    setError('')
    if (index === tripQuestions.length - 1) onComplete(updated)
    else setIndex(index + 1)
  }

  return (
    <>
      <div className="progress"><i style={{ width: `${((index + 1) / tripQuestions.length) * 100}%` }}/></div>
      <span className="eyebrow dark">TRIP QUESTION {index + 1} OF {tripQuestions.length}</span>
      <h2>{item.title}</h2>

      {(item.type === 'scale_7' || item.type === 'slider_100') && (
        <div className="fuzzy-field">
          <label><span>Your answer</span><b>{numeric}{item.type === 'slider_100' ? '%' : ' / 7'}</b></label>
          <input type="range" min={item.type === 'scale_7' ? 1 : 0}
            max={item.type === 'scale_7' ? 7 : 100} step={1} value={numeric}
            onChange={event => update(Number(event.target.value))}/>
        </div>
      )}

      {item.type === 'single_choice' && (
        <div className="quiz-options">
          {item.options?.map(option => (
            <button type="button" key={option} className={answer === option ? 'selected' : ''}
              onClick={() => update(option)} aria-pressed={answer === option}>{option}</button>
          ))}
        </div>
      )}

      {item.type === 'multiple_choice' && (
        <>
          <p>Select one or more options.</p>
          <div className="tags">
            {item.options?.map(option => (
              <button type="button" key={option}
                className={Array.isArray(answer) && answer.includes(option) ? 'selected' : ''}
                aria-pressed={Array.isArray(answer) && answer.includes(option)}
                onClick={() => toggle(option)}>{option}</button>
            ))}
          </div>
        </>
      )}

      {item.type === 'budget' && (
        <div className="trip-basics">
          <label><span>Preferred budget</span><input type="number" min="0" step="1"
            value={budgetDraft.preferred} onChange={e => setBudgetDraft(p => ({ ...p, preferred: e.target.value }))}/></label>
          <label><span>Maximum budget</span><input type="number" min="1" step="1"
            value={budgetDraft.maximum} onChange={e => setBudgetDraft(p => ({ ...p, maximum: e.target.value }))}/></label>
          <label><span>Currency</span><select value={budgetDraft.currency}
            onChange={e => setBudgetDraft(p => ({ ...p, currency: e.target.value }))}>
            <option value="CHF">CHF</option><option value="EUR">EUR</option>
          </select></label>
        </div>
      )}

      {error && <p role="alert" style={{ color: '#aa3737' }}>{error}</p>}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginTop: 20 }}>
        <button type="button" className="skip" disabled={index === 0}
          onClick={() => { setError(''); setIndex(i => Math.max(0, i - 1)) }}>Previous</button>
        <button type="button" className="primary" onClick={next}>
          {index === tripQuestions.length - 1 ? 'Finish trip questionnaire' : 'Continue'}
        </button>
      </div>
    </>
  )
}
