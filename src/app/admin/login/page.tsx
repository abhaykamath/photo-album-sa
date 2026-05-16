'use client'

import { useActionState } from 'react'
import { loginAction } from '../actions'

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(loginAction, { error: null })

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-sm">
        <div className="mb-6 text-center">
          <span className="text-3xl">🔐</span>
          <h1 className="mt-2 text-xl font-semibold text-gray-800">S&amp;A Admin</h1>
          <p className="text-sm text-gray-400 mt-1">Photo management panel</p>
        </div>

        <form action={formAction} className="space-y-4">
          <input
            name="password"
            type="password"
            placeholder="Password"
            required
            autoFocus
            className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-gray-800 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />

          {state?.error && (
            <p className="text-sm text-red-500 bg-red-50 rounded-lg px-3 py-2">{state.error}</p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="w-full py-2.5 rounded-lg bg-gray-900 text-white font-medium hover:bg-gray-700 disabled:opacity-50 transition-colors"
          >
            {pending ? 'Checking…' : 'Enter'}
          </button>
        </form>
      </div>
    </div>
  )
}
