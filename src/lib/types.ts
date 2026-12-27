export type CalcStep = {
  title: string
  formula: string
  substitution: string
  result: string
}

export type CalcSuccess<T> = {
  ok: true
  values: T
  steps: CalcStep[]
}

export type CalcFailure = {
  ok: false
  errors: string[]
}

export type CalcResult<T> = CalcSuccess<T> | CalcFailure

export function fail(errors: string[]): CalcFailure {
  return { ok: false, errors }
}

export function succeed<T>(values: T, steps: CalcStep[]): CalcSuccess<T> {
  return { ok: true, values, steps }
}
