'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import {
  Search,
  Filter,
  Plus,
  MessageSquare,
  MapPin,
  User,
  Clock,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Loader2,
  ChevronRight,
  BarChart3,
  TrendingUp,
  ClipboardList,
  Zap
} from 'lucide-react'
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
  reporter: { id: string; name: string; email: string }
  assignee: { id: string; name: string; email: string } | null
  _count: { comments: number }
}

export default function DashboardPage() {
  const { data: session } = useSession()
  const [issues, setIssues] = useState<Issue[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    category: '',
  })
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    fetchIssues()
  }, [filters])

  const fetchIssues = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filters.status) params.append('status', filters.status)
      if (filters.priority) params.append('priority', filters.priority)
      if (filters.category) params.append('category', filters.category)
      if (search) params.append('search', search)

      const response = await fetch(`/api/issues?${params}`)
      if (response.ok) {
        const data = await response.json()
        setIssues(data)
      }
    } catch (error) {
      console.error('Error fetching issues:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    fetchIssues()
  }

  const getPriorityBadge = (priority: string) => {
    const p = PRIORITIES.find((p) => p.value === priority)
    return <span className={`badge ${p?.color || 'badge-low'}`}>{p?.label || priority}</span>
  }

  const getStatusBadge = (status: string) => {
    const s = STATUSES.find((s) => s.value === status)
    return <span className={`badge ${s?.color || 'badge-open'}`}>{s?.label || status}</span>
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'RESOLVED':
      case 'CLOSED':
        return <CheckCircle2 className="h-5 w-5 text-emerald-400" />
      case 'IN_PROGRESS':
        return <Loader2 className="h-5 w-5 text-amber-400 animate-spin" />
      case 'ON_HOLD':
        return <XCircle className="h-5 w-5 text-gray-500" />
      default:
        return <AlertCircle className="h-5 w-5 text-blue-400" />
    }
  }

  // Calculate stats
  const stats = {
    total: issues.length,
    open: issues.filter((i) => i.status === 'OPEN').length,
    inProgress: issues.filter((i) => i.status === 'IN_PROGRESS').length,
    resolved: issues.filter((i) => i.status === 'RESOLVED' || i.status === 'CLOSED').length,
  }

  return (
    <div className="animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Issue Dashboard</h1>
          <p className="text-gray-400 mt-1">Track and manage reported issues</p>
        </div>
        <Link href="/issues/new" className="btn btn-primary">
          <Plus className="h-4 w-4" />
          Report Issue
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="stat-card group hover:border-slate-600 transition-all duration-200">
          <div className="flex items-center justify-between mb-3">
            <p className="stat-card-label">Total Issues</p>
            <div className="p-2 bg-gray-500/10 rounded-lg">
              <ClipboardList className="h-5 w-5 text-gray-400" />
            </div>
          </div>
          <p className="stat-card-value text-white">{stats.total}</p>
        </div>

        <div className="stat-card group hover:border-blue-500/30 transition-all duration-200">
          <div className="flex items-center justify-between mb-3">
            <p className="stat-card-label">Open</p>
            <div className="p-2 bg-blue-500/10 rounded-lg">
              <AlertCircle className="h-5 w-5 text-blue-400" />
            </div>
          </div>
          <p className="stat-card-value text-blue-400">{stats.open}</p>
        </div>

        <div className="stat-card group hover:border-amber-500/30 transition-all duration-200">
          <div className="flex items-center justify-between mb-3">
            <p className="stat-card-label">In Progress</p>
            <div className="p-2 bg-amber-500/10 rounded-lg">
              <Zap className="h-5 w-5 text-amber-400" />
            </div>
          </div>
          <p className="stat-card-value text-amber-400">{stats.inProgress}</p>
        </div>

        <div className="stat-card group hover:border-emerald-500/30 transition-all duration-200">
          <div className="flex items-center justify-between mb-3">
            <p className="stat-card-label">Resolved</p>
            <div className="p-2 bg-emerald-500/10 rounded-lg">
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            </div>
          </div>
          <p className="stat-card-value text-emerald-400">{stats.resolved}</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="card p-4 mb-6">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search issues by title or description..."
              className="input pl-11"
            />
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className={`btn ${showFilters ? 'btn-primary' : 'btn-secondary'}`}
            >
              <Filter className="h-4 w-4" />
              <span className="hidden sm:inline">Filters</span>
            </button>
            <button type="submit" className="btn btn-primary">
              Search
            </button>
          </div>
        </form>

        {showFilters && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 pt-4 border-t border-slate-700 animate-fade-in">
            <div>
              <label className="label">Status</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
                className="input"
              >
                <option value="">All Statuses</option>
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Priority</label>
              <select
                value={filters.priority}
                onChange={(e) => setFilters((f) => ({ ...f, priority: e.target.value }))}
                className="input"
              >
                <option value="">All Priorities</option>
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Category</label>
              <select
                value={filters.category}
                onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
                className="input"
              >
                <option value="">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Issues List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16">
          <Loader2 className="loading-spinner mb-4" />
          <p className="text-gray-500">Loading issues...</p>
        </div>
      ) : issues.length === 0 ? (
        <div className="empty-state">
          <AlertCircle className="empty-state-icon" />
          <h3 className="empty-state-title">No issues found</h3>
          <p className="empty-state-description">
            {search || filters.status || filters.priority || filters.category
              ? 'Try adjusting your filters or search terms'
              : 'No issues have been reported yet'}
          </p>
          <Link href="/issues/new" className="btn btn-primary">
            <Plus className="h-4 w-4" />
            Report First Issue
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {issues.map((issue) => (
            <Link key={issue.id} href={`/issues/${issue.id}`} className="block group">
              <div className="card p-4 card-hover">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 mt-0.5">{getStatusIcon(issue.status)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-gray-100 group-hover:text-emerald-400 transition-colors duration-200 truncate">
                          {issue.title}
                        </h3>
                        <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                          {issue.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {getPriorityBadge(issue.priority)}
                        {getStatusBadge(issue.status)}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3 text-sm text-gray-500">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" />
                        {issue.location}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5" />
                        {issue.reporter.name}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDistanceToNow(new Date(issue.createdAt), { addSuffix: true })}
                      </span>
                      {issue._count.comments > 0 && (
                        <span className="flex items-center gap-1.5">
                          <MessageSquare className="h-3.5 w-3.5" />
                          {issue._count.comments}
                        </span>
                      )}
                      {issue.assignee && (
                        <span className="flex items-center gap-1.5 text-emerald-400">
                          <User className="h-3.5 w-3.5" />
                          Assigned to {issue.assignee.name}
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-600 group-hover:text-gray-400 transition-colors duration-200 flex-shrink-0 hidden sm:block" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
