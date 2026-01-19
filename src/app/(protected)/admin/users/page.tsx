'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { formatDistanceToNow } from 'date-fns'
import {
  UserPlus,
  Edit2,
  Trash2,
  Shield,
  Wrench,
  User as UserIcon,
  Loader2,
  AlertCircle,
  X,
  Users,
  ClipboardList,
  Mail,
  Building
} from 'lucide-react'
import { ROLES } from '@/lib/constants'

interface User {
  id: string
  email: string
  name: string
  role: string
  department: string | null
  createdAt: string
  _count: {
    reportedIssues: number
    assignedIssues: number
  }
}

export default function UsersPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'EMPLOYEE',
    department: '',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    // Redirect non-admins and non-technicians
    if (session && session.user.role !== 'ADMIN' && session.user.role !== 'TECHNICIAN') {
      router.push('/dashboard')
    }
  }, [session, router])

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users')
      if (response.ok) {
        const data = await response.json()
        setUsers(data)
      }
    } catch (error) {
      console.error('Error fetching users:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to create user')
      }

      setShowCreateModal(false)
      resetForm()
      fetchUsers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setSubmitting(false)
    }
  }

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingUser) return

    setError('')
    setSubmitting(true)

    try {
      const updateData: any = {
        name: formData.name,
        email: formData.email,
        role: formData.role,
        department: formData.department || null,
      }

      if (formData.password) {
        updateData.password = formData.password
      }

      const response = await fetch(`/api/users/${editingUser.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to update user')
      }

      setShowEditModal(false)
      setEditingUser(null)
      resetForm()
      fetchUsers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteUser = async (userId: string, userName: string) => {
    if (!confirm(`Are you sure you want to delete ${userName}?`)) return

    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to delete user')
      }

      fetchUsers()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete user')
    }
  }

  const openEditModal = (user: User) => {
    setEditingUser(user)
    setFormData({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      department: user.department || '',
    })
    setShowEditModal(true)
  }

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'EMPLOYEE',
      department: '',
    })
    setError('')
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return <Shield className="h-4 w-4 text-purple-400" />
      case 'TECHNICIAN':
        return <Wrench className="h-4 w-4 text-cyan-400" />
      default:
        return <UserIcon className="h-4 w-4 text-gray-400" />
    }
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
        <p className="text-gray-500">Loading users...</p>
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">User Management</h1>
          <p className="text-gray-400 mt-1">Manage employees and technicians</p>
        </div>
        {session?.user?.role === 'ADMIN' && (
          <button
            onClick={() => {
              resetForm()
              setShowCreateModal(true)
            }}
            className="btn btn-primary"
          >
            <UserPlus className="h-4 w-4" />
            Add User
          </button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="stat-card group hover:border-surface-600 transition-all duration-200">
          <div className="flex items-center justify-between mb-3">
            <p className="stat-card-label">Total Users</p>
            <div className="p-2 bg-gray-500/10 rounded-lg">
              <Users className="h-5 w-5 text-gray-400" />
            </div>
          </div>
          <p className="stat-card-value text-white">{users.length}</p>
        </div>

        <div className="stat-card group hover:border-purple-500/30 transition-all duration-200">
          <div className="flex items-center justify-between mb-3">
            <p className="stat-card-label">Administrators</p>
            <div className="p-2 bg-purple-500/10 rounded-lg">
              <Shield className="h-5 w-5 text-purple-400" />
            </div>
          </div>
          <p className="stat-card-value text-purple-400">
            {users.filter((u) => u.role === 'ADMIN').length}
          </p>
        </div>

        <div className="stat-card group hover:border-cyan-500/30 transition-all duration-200">
          <div className="flex items-center justify-between mb-3">
            <p className="stat-card-label">Technicians</p>
            <div className="p-2 bg-cyan-500/10 rounded-lg">
              <Wrench className="h-5 w-5 text-cyan-400" />
            </div>
          </div>
          <p className="stat-card-value text-cyan-400">
            {users.filter((u) => u.role === 'TECHNICIAN').length}
          </p>
        </div>

        <div className="stat-card group hover:border-gray-500/30 transition-all duration-200">
          <div className="flex items-center justify-between mb-3">
            <p className="stat-card-label">Employees</p>
            <div className="p-2 bg-gray-500/10 rounded-lg">
              <UserIcon className="h-5 w-5 text-gray-400" />
            </div>
          </div>
          <p className="stat-card-value text-gray-400">
            {users.filter((u) => u.role === 'EMPLOYEE').length}
          </p>
        </div>
      </div>

      {/* Users Table */}
      <div className="table-container">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="table-header">
              <tr>
                <th>User</th>
                <th>Role</th>
                <th className="hidden md:table-cell">Department</th>
                <th className="hidden sm:table-cell">Issues</th>
                <th className="hidden lg:table-cell">Joined</th>
                {session?.user?.role === 'ADMIN' && (
                  <th className="text-right">Actions</th>
                )}
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="table-row">
                  <td className="table-cell">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-surface-700 rounded-full flex items-center justify-center flex-shrink-0 ring-1 ring-surface-600">
                        {getRoleIcon(user.role)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-gray-200 truncate">{user.name}</p>
                        <p className="text-sm text-gray-500 truncate flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="table-cell">
                    <span className={`badge ${getRoleBadgeClass(user.role)}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="table-cell hidden md:table-cell">
                    {user.department ? (
                      <span className="text-gray-300 flex items-center gap-1.5">
                        <Building className="h-3.5 w-3.5 text-gray-500" />
                        {user.department}
                      </span>
                    ) : (
                      <span className="text-gray-600">-</span>
                    )}
                  </td>
                  <td className="table-cell hidden sm:table-cell">
                    <div className="flex items-center gap-3 text-sm">
                      <span className="flex items-center gap-1 text-gray-400">
                        <ClipboardList className="h-3.5 w-3.5" />
                        {user._count.reportedIssues}
                      </span>
                      {user.role === 'TECHNICIAN' && (
                        <span className="flex items-center gap-1 text-cyan-400">
                          <Wrench className="h-3.5 w-3.5" />
                          {user._count.assignedIssues}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="table-cell hidden lg:table-cell text-sm text-gray-500">
                    {formatDistanceToNow(new Date(user.createdAt), { addSuffix: true })}
                  </td>
                  {session?.user?.role === 'ADMIN' && (
                    <td className="table-cell">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => openEditModal(user)}
                          className="icon-btn"
                          title="Edit user"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        {user.id !== session.user.id && (
                          <button
                            onClick={() => handleDeleteUser(user.id, user.name)}
                            className="icon-btn-danger"
                            title="Delete user"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create User Modal */}
      {showCreateModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Create New User</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="icon-btn"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="alert-error mb-4 animate-fade-in">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <span className="text-sm">{error}</span>
              </div>
            )}

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="label">Full Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData((f) => ({ ...f, name: e.target.value }))}
                  className="input"
                  placeholder="John Doe"
                  required
                />
              </div>
              <div>
                <label className="label">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData((f) => ({ ...f, email: e.target.value }))}
                  className="input"
                  placeholder="john@company.com"
                  required
                />
              </div>
              <div>
                <label className="label">Password</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData((f) => ({ ...f, password: e.target.value }))}
                  className="input"
                  placeholder="Min 12 chars, uppercase, lowercase, number, special"
                  required
                  minLength={12}
                />
                <p className="mt-1.5 text-xs text-gray-500">
                  Must be at least 12 characters with uppercase, lowercase, number, and special character.
                </p>
              </div>
              <div>
                <label className="label">Role</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData((f) => ({ ...f, role: e.target.value }))}
                  className="input"
                >
                  {ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Department (optional)</label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={(e) => setFormData((f) => ({ ...f, department: e.target.value }))}
                  className="input"
                  placeholder="Engineering, Sales, etc."
                />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn btn-primary">
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    'Create User'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditModal && editingUser && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Edit User</h3>
              <button
                onClick={() => {
                  setShowEditModal(false)
                  setEditingUser(null)
                }}
                className="icon-btn"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="alert-error mb-4 animate-fade-in">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <span className="text-sm">{error}</span>
              </div>
            )}

            <form onSubmit={handleUpdateUser} className="space-y-4">
              <div>
                <label className="label">Full Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData((f) => ({ ...f, name: e.target.value }))}
                  className="input"
                  required
                />
              </div>
              <div>
                <label className="label">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData((f) => ({ ...f, email: e.target.value }))}
                  className="input"
                  required
                />
              </div>
              <div>
                <label className="label">New Password</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData((f) => ({ ...f, password: e.target.value }))}
                  className="input"
                  placeholder="Leave blank to keep current"
                  minLength={12}
                />
                <p className="mt-1.5 text-xs text-gray-500">
                  Leave empty to keep current password. If changing, must be at least 12 characters with uppercase, lowercase, number, and special character.
                </p>
              </div>
              <div>
                <label className="label">Role</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData((f) => ({ ...f, role: e.target.value }))}
                  className="input"
                >
                  {ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Department (optional)</label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={(e) => setFormData((f) => ({ ...f, department: e.target.value }))}
                  className="input"
                  placeholder="Engineering, Sales, etc."
                />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false)
                    setEditingUser(null)
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn btn-primary">
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
