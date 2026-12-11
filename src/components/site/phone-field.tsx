'use client'

import { Field } from '@/components/ui/field'
import { Select, type SelectOption } from '@/components/ui/select'
import { countries, flag, formatNational, getCountry, nationalDigits } from '@/lib/countries'

const OPTIONS: readonly SelectOption[] = countries.map((c) => ({
  value: c.iso,
  label: c.name,
  hint: `+${c.dial}`,
  prefix: <span aria-hidden>{flag(c.iso)}</span>,
}))

type Props = {
  iso: string
  onIsoChange: (iso: string) => void
  digits: string
  onDigitsChange: (digits: string) => void
  error?: string | null
  disabled?: boolean
}

/** Country select plus a formatted national number. Emit E.164 with toE164 from lib/countries. */
export function PhoneField({ iso, onIsoChange, digits, onDigitsChange, error, disabled }: Props) {
  const country = getCountry(iso)
  return (
    <Field
      label="Phone number"
      name="phone"
      type="tel"
      inputMode="tel"
      autoComplete="tel-national"
      placeholder={formatNational(country, '5551234567890'.slice(0, country.max))}
      value={formatNational(country, digits)}
      onChange={(e) => onDigitsChange(nationalDigits(country, e.target.value))}
      error={error}
      disabled={disabled}
      leading={
        <Select
          bare
          label="Country"
          value={iso}
          onValueChange={onIsoChange}
          options={OPTIONS}
          disabled={disabled}
          display={
            <>
              <span aria-hidden>{flag(iso)}</span>
              <span className="tabular">+{country.dial}</span>
            </>
          }
        />
      }
    />
  )
}
