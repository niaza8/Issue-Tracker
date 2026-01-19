'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { formatDistanceToNow, format } from 'date-fns'
import {
  ArrowLeft,
  MapPin,
  User,
  Clock,
  Send,
  Edit2,
  Trash2,
  UserPlus,
  AlertCircle,
  Loader2,
  History,
  Tag,
  Building,
  Mail,
  Calendar,
  CheckCircle2,
  X
} from 'lucide-react'
import Link from 'next/link'
import { CATEGORIES, PRIORITIES, STATUSES } from '@/lib/constants'

interface Issue {
  id: string
  title: string
  description: string
  category: string
  priority: string
  status: string
  location: string
  createdAt: string
  updatedAt: string
  resolvedAt: string | null
  reporter: { id: string; name: string; email: string; department: string | null }
  assignee: { id: string; name: string; email: string; department: string | null } | null
  comments: Array<{
    id: string
    content: string
    createdAt: string
    author: { id: string; name: string; role: string }
  }>
  statusHistory: Array<{
    id: string
    oldStatus: string | null
    newStatus: string
    changedAt: string
    changedBy: string
    note: string | null
  }>
}

interface User {
  id: string
  name: string
  email: string
  role: string
}

export default function IssueDetailPage({ params }: { params: { id: string } }) {
  const { data: session } = useSession()
  const router = useRouter()
  const [issue, setIssue] = useState<Issue | null>(null)
  const [loading, setLoading] = useState(true)
  const [comment, setComment] = useState('')
  const [submittingComment, setSubmittingComment] = useState(false)
  const [showStatusModal, setShowStatusModal] = useState(false)
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [technicians, setTechnicians] = useState<User[]>([])
  const [statusNote, setStatusNote] = useState('')
  const [newStatus, setNewStatus] = useState('')
  const [updating, setUpdating] = useState(false)

  const canModify =
    session?.user?.role === 'ADMIN' ||
    session?.user?.role === 'TECHNICIAN' ||
    issue?.reporter.id === session?.user?.id

  const canAssign = session?.user?.role === 'ADMIN' || session?.user?.role === 'TECHNICIAN'

  useEffect(() => {
    fetchIssue()
    if (canAssign) {
      fetchTechnicians()
    }
  }, [params.id])

  const fetchIssue = async () => {
    try {
      const response = await fetch(`/api/issues/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        setIssue(data)
      } else if (response.status === 404) {
        router.push('/dashboard')
      }
    } catch (error) {
      console.error('Error fetching issue:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchTechnicians = async () => {
    try {
      const response = await fetch('/api/users?role=TECHNICIAN')
      if (response.ok) {
        const data = await response.json()
        setTechnicians(data)
      }
    } catch (error) {
      console.error('Error fetching technicians:', error)
    }
  }

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!comment.trim()) return

    setSubmittingComment(true)
    try {
      const response = await fetch(`/api/issues/${params.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: comment }),
      })

      if (response.ok) {
        setComment('')
        fetchIssue()
      }
    } catch (error) {
      console.error('Error adding comment:', error)
    } finally {
      setSubmittingComment(false)
    }
  }

  const handleStatusUpdate = async () => {
    if (!newStatus) return

    setUpdating(true)
    try {
      const response = await fetch(`/api/issues/${params.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, statusNote }),
      })

      if (response.ok) {
        setShowStatusModal(false)
        setStatusNote('')
        setNewStatus('')
        fetchIssue()
      }
    } catch (error) {
      console.error('Error updating status:', error)
    } finally {
      setUpdating(false)
    }
  }

  const handleAssign = async (assigneeId: string | null) => {
    setUpdating(true)
    try {
      const response = await fetch(`/api/issues/${params.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assigneeId }),
      })

      if (response.ok) {
        setShowAssignModal(false)
        fetchIssue()
      }
    } catch (error) {
      console.error('Error assigning issue:', error)
    } finally {
      setUpdating(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this issue?')) return

    try {
      const response = await fetch(`/api/issues/${params.id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        router.push('/dashboard')
      }
    } catch (error) {
      console.error('Error deleting issue:', error)
    }
  }

  const getPriorityBadge = (priority: string) => {
    const p = PRIORITIES.find((p) => p.value === priority)
    return <span className={`badge ${p?.color || 'badge-low'}`}>{p?.label || priority}</span>
  }

  const getStatusBadge = (status: string) => {
    const s = STATUSES.find((s) => s.value === status)
    return <span className={`badge ${s?.color || 'badge-open'}`}>{s?.label || status}</span>
  }

  const getCategoryLabel = (category: string) => {
    const c = CATEGORIES.find((c) => c.value === category)
    return c?.label || category
  }

  const getRoleBadgeClass = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'badge-admin'
      case 'TECHNICIAN':
        return 'badge-technician'
      default:
        return 'badge-employee'
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <Loader2 className="loading-spinner mb-4" />
        <p className="text-gray-500">Loading issue details...</p>
      </div>
    )
  }

  if (!issue) {
    return (
      <div className="empty-state">
        <AlertCircle className="empty-state-icon" />
        <h3 className="empty-state-title">Issue not found</h3>
        <p className="empty-state-description">
          The issue you are looking for does not exist or has been deleted.
        </p>
        <Link href="/dashboard" className="btn btn-primary">
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      {/* Back Link */}
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-gray-400 hover:text-gray-200 mb-6 transition-colors duration-200"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Issue Header Card */}
          <div className="card p-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
              <h1 className="text-2xl font-bold text-white">{issue.title}</h1>
              <div className="flex items-center gap-2 flex-shrink-0">
                {getPriorityBadge(issue.priority)}
                {getStatusBadge(issue.status)}
              </div>
            </div>

            <p className="text-gray-300 whitespace-pre-wrap leading-relaxed">{issue.description}</p>

            <div className="flex flex-wrap items-center gap-4 mt-6 pt-4 border-t border-surface-700 text-sm text-gray-400">
              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                {issue.location}
              </span>
              <span className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                {formatDistanceToNow(new Date(issue.createdAt), { addSuffix: true })}
              </span>
            </div>

            {/* Actions */}
            {canModify && (
              <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-surface-700">
                <button
                  onClick={() => {
                    setNewStatus(issue.status)
                    setShowStatusModal(true)
                  }}
                  className="btn btn-secondary"
                >
                  <Edit2 className="h-4 w-4" />
                  Update Status
                </button>
                {canAssign && (
                  <button
                    onClick={() => setShowAssignModal(true)}
                    className="btn btn-secondary"
                  >
                    <UserPlus className="h-4 w-4" />
                    {issue.assignee ? 'Reassign' : 'Assign'}
                  </button>
                )}
                {session?.user?.role === 'ADMIN' && (
                  <button
                    onClick={handleDelete}
                    className="btn btn-danger"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Comments Card */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              Comments
              <span className="text-sm font-normal text-gray-500">({issue.comments.length})</span>
            </h2>

            <div className="space-y-4 mb-6">
              {issue.comments.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No comments yet. Be the first to comment.</p>
              ) : (
                issue.comments.map((c) => (
                  <div key={c.id} className="flex gap-3 p-4 bg-surface-700/30 rounded-lg">
                    <div className="flex-shrink-0 w-10 h-10 bg-surface-600 rounded-full flex items-center justify-center">
                      <User className="h-5 w-5 text-gray-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-medium text-gray-200">{c.author.name}</span>
                        <span className={`badge text-[10px] py-0.5 ${getRoleBadgeClass(c.author.role)}`}>
                          {c.author.role}
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-gray-300">{c.content}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleAddComment} className="flex gap-3">
              <input
                type="text"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write a comment..."
                className="input flex-1"
              />
              <button
                type="submit"
                disabled={submittingComment || !comment.trim()}
                className="btn btn-primary"
              >
                {submittingComment ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Send
              </button>
            </form>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Details Card */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Details</h2>
            <dl className="space-y-4">
              <div className="flex items-start gap-3">
                <Tag className="h-5 w-5 text-gray-500 flex-shrink-0 mt-0.5" />
                <div>
                  <dt className="text-sm text-gray-500">Category</dt>
                  <dd className="font-medium text-gray-200">{getCategoryLabel(issue.category)}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <User className="h-5 w-5 text-gray-500 flex-shrink-0 mt-0.5" />
                <div>
                  <dt className="text-sm text-gray-500">Reported By</dt>
                  <dd className="font-medium text-gray-200">{issue.reporter.name}</dd>
                  <dd className="text-sm text-gray-400 flex items-center gap-1 mt-0.5">
                    <Mail className="h-3 w-3" />
                    {issue.reporter.email}
                  </dd>
                  {issue.reporter.department && (
                    <dd className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                      <Building className="h-3 w-3" />
                      {issue.reporter.department}
                    </dd>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <UserPlus className="h-5 w-5 text-gray-500 flex-shrink-0 mt-0.5" />
                <div>
                  <dt className="text-sm text-gray-500">Assigned To</dt>
                  <dd className="font-medium text-gray-200">
                    {issue.assignee ? issue.assignee.name : 'Unassigned'}
                  </dd>
                  {issue.assignee && (
                    <dd className="text-sm text-gray-400 flex items-center gap-1 mt-0.5">
                      <Mail className="h-3 w-3" />
                      {issue.assignee.email}
                    </dd>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-gray-500 flex-shrink-0 mt-0.5" />
                <div>
                  <dt className="text-sm text-gray-500">Created</dt>
                  <dd className="font-medium text-gray-200">
                    {format(new Date(issue.createdAt), 'PPP')}
                  </dd>
                  <dd className="text-sm text-gray-500">
                    {format(new Date(issue.createdAt), 'p')}
                  </dd>
                </div>
              </div>

              {issue.resolvedAt && (
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-sm text-gray-500">Resolved</dt>
                    <dd className="font-medium text-emerald-400">
                      {format(new Date(issue.resolvedAt), 'PPP')}
                    </dd>
                    <dd className="text-sm text-gray-500">
                      {format(new Date(issue.resolvedAt), 'p')}
                    </dd>
                  </div>
                </div>
              )}
            </dl>
          </div>

          {/* Status History Card */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <History className="h-5 w-5" />
              Status History
            </h2>
            <div className="space-y-3">
              {issue.statusHistory.map((h, index) => (
                <div
                  key={h.id}
                  className={`relative pl-4 pb-3 ${
                    index !== issue.statusHistory.length - 1 ? 'border-l border-surface-600' : ''
                  }`}
                >
                  <div className="absolute -left-1.5 top-0 w-3 h-3 bg-surface-600 rounded-full ring-4 ring-surface-800" />
                  <div className="text-sm">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      {h.oldStatus && (
                        <>
                          {getStatusBadge(h.oldStatus)}
                          <span className="text-gray-500">to</span>
                        </>
                      )}
                      {getStatusBadge(h.newStatus)}
                    </div>
                    {h.note && <p className="text-gray-400 mt-1">{h.note}</p>}
                    <p className="text-gray-500 text-xs mt-1">
                      {formatDistanceToNow(new Date(h.changedAt), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Status Update Modal */}
      {showStatusModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Update Status</h3>
              <button
                onClick={() => setShowStatusModal(false)}
                className="icon-btn"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="label">New Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="input"
                >
                  {STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Note (optional)</label>
                <textarea
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  className="input resize-none"
                  rows={3}
                  placeholder="Add a note about this status change..."
                />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button
                  onClick={() => setShowStatusModal(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={handleStatusUpdate}
                  disabled={updating}
                  className="btn btn-primary"
                >
                  {updating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    'Update'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Assign Modal */}
      {showAssignModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Assign Issue</h3>
              <button
                onClick={() => setShowAssignModal(false)}
                className="icon-btn"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-2">
              <button
                onClick={() => handleAssign(null)}
                className="w-full text-left p-4 rounded-lg bg-surface-700/50 hover:bg-surface-700 transition-colors duration-200 border border-surface-600"
              >
                <span className="font-medium text-gray-200">Unassigned</span>
                <span className="text-sm text-gray-500 block mt-0.5">Remove current assignment</span>
              </button>
              {technicians.map((tech) => (
                <button
                  key={tech.id}
                  onClick={() => handleAssign(tech.id)}
                  className={`w-full text-left p-4 rounded-lg transition-colors duration-200 border ${
                    issue.assignee?.id === tech.id
                      ? 'bg-primary-600/10 border-primary-500/30 ring-1 ring-primary-500/20'
                      : 'bg-surface-700/50 border-surface-600 hover:bg-surface-700'
                  }`}
                >
                  <span className="font-medium text-gray-200">{tech.name}</span>
                  <span className="text-sm text-gray-500 block mt-0.5">{tech.email}</span>
                </button>
              ))}
            </div>
            <div className="flex justify-end mt-6">
              <button onClick={() => setShowAssignModal(false)} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
