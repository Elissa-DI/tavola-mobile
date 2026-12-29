import { isAxiosError } from 'axios'

/**
 * Codes the API puts in `error.code` when it refuses a sensitive change. They
 * come with 422, not 401, so a wrong password never looks like an ended session.
 */
export type AccountErrorCode =
  'wrong_password' | 'mfa_required' | 'mfa_invalid' | 'password_not_set' | 'last_owner'

export function accountErrorCode(error: unknown): AccountErrorCode | undefined {
  if (!isAxiosError<{ error?: { code?: AccountErrorCode } }>(error)) return undefined
  return error.response?.data?.error?.code
}
