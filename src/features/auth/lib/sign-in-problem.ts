import { isAxiosError } from 'axios'

import { getApiErrorMessage, isCaptchaRequired, statusOf } from '@/lib/api-error'

export interface Problem {
  tone: 'error' | 'warning'
  title: string
  message: string
  /** The website can show the "are you human" check, the app cannot. */
  offerWeb?: boolean
}

const OFFLINE: Problem = {
  tone: 'warning',
  title: 'No connection',
  message: 'We could not reach Tavola. Check your internet and try again.',
}

const isOffline = (error: unknown) => isAxiosError(error) && !error.response

/** Turns a refused sign-in into words that say what to do next. */
export function signInProblem(error: unknown): Problem {
  if (isOffline(error)) return OFFLINE
  if (isCaptchaRequired(error))
    return {
      tone: 'warning',
      title: 'Extra check needed',
      message:
        'There were too many wrong tries from this phone. Wait about 15 minutes, or sign in on the website, where you can pass the check now.',
      offerWeb: true,
    }
  switch (statusOf(error)) {
    case 429:
      return {
        tone: 'warning',
        title: 'Too many tries',
        message: 'Sign-in is paused for your safety. Wait a few minutes, then try again.',
      }
    case 401:
      return {
        tone: 'error',
        title: 'That did not match',
        message: 'Check the venue code, email and password.',
      }
    case 403:
      return {
        tone: 'error',
        title: 'You cannot sign in here',
        message: 'This account or venue is not active. Ask your manager for help.',
      }
    default:
      return {
        tone: 'error',
        title: 'Could not sign in',
        message: getApiErrorMessage(error, 'Something went wrong. Please try again.'),
      }
  }
}

/** The same for the second step, where a 401 can also mean "start again". */
export function codeProblem(error: unknown): Problem {
  if (statusOf(error) !== 401) return signInProblem(error)
  if (/^unauthorized/i.test(getApiErrorMessage(error, '')))
    return {
      tone: 'warning',
      title: 'This took too long',
      message: 'Go back and enter your password again to get a new check.',
    }
  return {
    tone: 'error',
    title: 'That code did not work',
    message: 'Codes change every 30 seconds. Try the one you see now.',
  }
}
