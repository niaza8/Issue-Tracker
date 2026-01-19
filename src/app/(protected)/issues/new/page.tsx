'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  AlertCircle,
  Send,
  FileText,
  Tag,
  AlertTriangle,
  MapPin,
  ArrowLeft,
  Loader2
} from 'lucide-react'
import Link from 'next/link'
import { CATEGORIES, PRIORITIES } from '@/lib/constants'

export default function NewIssuePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'IT',
    priority: 'MEDIUM',
    location: '',
  })

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/issues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to create issue')
      }

      const issue = await response.json()
      router.push(`/issues/${issue.id}`)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      {/* Back Link */}
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-gray-400 hover:text-gray-200 mb-6 transition-colors duration-200"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Report New Issue</h1>
        <p className="text-gray-400 mt-2">
          Describe the problem you are experiencing so we can help resolve it quickly.
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="alert-error mb-6 animate-fade-in">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="card p-6 space-y-6">
        {/* Title Field */}
        <div>
          <label htmlFor="title" className="label flex items-center gap-2">
            <FileText className="h-4 w-4 text-gray-500" />
            Issue Title
          </label>
          <input
            id="title"
            name="title"
            type="text"
            value={formData.title}
            onChange={handleChange}
            className="input"
            placeholder="Brief description of the problem"
            required
          />
          <p className="mt-1.5 text-xs text-gray-500">
            Provide a clear and concise title that summarizes the issue.
          </p>
        </div>

        {/* Category and Priority - Two columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="category" className="label flex items-center gap-2">
              <Tag className="h-4 w-4 text-gray-500" />
              Category
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="input"
              required
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="priority" className="label flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-gray-500" />
              Priority
            </label>
            <select
              id="priority"
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              className="input"
              required
            >
              {PRIORITIES.map((pri) => (
                <option key={pri.value} value={pri.value}>
                  {pri.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Location Field */}
        <div>
          <label htmlFor="location" className="label flex items-center gap-2">
            <MapPin className="h-4 w-4 text-gray-500" />
            Location
          </label>
          <input
            id="location"
            name="location"
            type="text"
            value={formData.location}
            onChange={handleChange}
            className="input"
            placeholder="Building A, Floor 2, Room 205"
            required
          />
          <p className="mt-1.5 text-xs text-gray-500">
            Specify where the issue is located (building, floor, room number).
          </p>
        </div>

        {/* Description Field */}
        <div>
          <label htmlFor="description" className="label flex items-center gap-2">
            <FileText className="h-4 w-4 text-gray-500" />
            Description
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={5}
            className="input resize-none"
            placeholder="Provide detailed information about the issue. Include any error messages, when it started, and what you have already tried."
            required
          />
          <p className="mt-1.5 text-xs text-gray-500">
            The more details you provide, the faster we can resolve your issue.
          </p>
        </div>

        {/* Form Actions */}
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t border-surface-700">
          <button
            type="button"
            onClick={() => router.back()}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Submit Issue
              </>
            )}
          </button>
        </div>
      </form>

      {/* Help Text */}
      <p className="mt-6 text-center text-sm text-gray-500">
        Need immediate assistance? Contact the help desk directly.
      </p>
    </div>
  )
}
