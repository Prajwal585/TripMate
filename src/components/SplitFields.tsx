import type { Member, SplitType } from '../types'
import type { FormErrors, FormValues } from '../utils/validation'
import FieldError from './FieldError'

interface SplitFieldsProps {
  members: Member[]
  values: FormValues
  errors: FormErrors
  onChange: (changes: Partial<FormValues>) => void
}

const SPLIT_OPTIONS: { value: SplitType; label: string }[] = [
  { value: 'equal', label: 'Equally' },
  { value: 'exact', label: 'Exact amounts' },
  { value: 'percent', label: 'Percentages' },
]

function SplitFields({ members, values, errors, onChange }: SplitFieldsProps) {
  const { splitType, selectedIds } = values
  const isExact = splitType === 'exact'
  const shares = isExact ? values.exactShares : values.percentShares

  function toggleMember(id: string, checked: boolean) {
    onChange({
      selectedIds: checked
        ? [...selectedIds, id]
        : selectedIds.filter((selected) => selected !== id),
    })
  }

  function changeShare(id: string, value: string) {
    const next = { ...shares, [id]: value }
    onChange(isExact ? { exactShares: next } : { percentShares: next })
  }

  return (
    <fieldset aria-describedby={errors.split ? 'split-error' : undefined}>
      <legend>Split</legend>

      <div className="split-types">
        {SPLIT_OPTIONS.map((option) => (
          <label key={option.value} className="choice">
            <input
              type="radio"
              name="splitType"
              checked={splitType === option.value}
              onChange={() => onChange({ splitType: option.value })}
            />
            {option.label}
          </label>
        ))}
      </div>

      {splitType === 'equal'
        ? members.map((member) => (
            <label key={member.id} className="choice member-row">
              <input
                type="checkbox"
                checked={selectedIds.includes(member.id)}
                aria-invalid={Boolean(errors.split)}
                onChange={(event) => toggleMember(member.id, event.target.checked)}
              />
              {member.name}
            </label>
          ))
        : members.map((member) => {
            const inputId = `share-${member.id}`
            const error = errors.shares?.[member.id]
            return (
              <div key={member.id} className="member-row">
                <label htmlFor={inputId}>
                  {member.name} ({isExact ? '₹' : '%'})
                </label>
                <input
                  id={inputId}
                  type="text"
                  inputMode="decimal"
                  value={shares[member.id] ?? ''}
                  aria-invalid={Boolean(error || errors.split)}
                  aria-describedby={error ? `${inputId}-error` : undefined}
                  onChange={(event) => changeShare(member.id, event.target.value)}
                />
                <FieldError id={`${inputId}-error`} message={error} />
              </div>
            )
          })}

      <FieldError id="split-error" message={errors.split} />
    </fieldset>
  )
}

export default SplitFields
