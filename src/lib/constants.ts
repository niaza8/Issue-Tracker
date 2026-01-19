export const CATEGORIES = [
  { value: 'IT', label: 'IT / Technology' },
  { value: 'HVAC', label: 'HVAC / Climate Control' },
  { value: 'PLUMBING', label: 'Plumbing' },
  { value: 'ELECTRICAL', label: 'Electrical' },
  { value: 'FURNITURE', label: 'Furniture' },
  { value: 'OTHER', label: 'Other' },
] as const

export const PRIORITIES = [
  { value: 'LOW', label: 'Low', color: 'badge-low' },
  { value: 'MEDIUM', label: 'Medium', color: 'badge-medium' },
  { value: 'HIGH', label: 'High', color: 'badge-high' },
  { value: 'URGENT', label: 'Urgent', color: 'badge-urgent' },
] as const

export const STATUSES = [
  { value: 'OPEN', label: 'Open', color: 'badge-open' },
  { value: 'IN_PROGRESS', label: 'In Progress', color: 'badge-in-progress' },
  { value: 'ON_HOLD', label: 'On Hold', color: 'badge-on-hold' },
  { value: 'RESOLVED', label: 'Resolved', color: 'badge-resolved' },
  { value: 'CLOSED', label: 'Closed', color: 'badge-closed' },
] as const

export const ROLES = [
  { value: 'EMPLOYEE', label: 'Employee' },
  { value: 'TECHNICIAN', label: 'Technician' },
  { value: 'ADMIN', label: 'Administrator' },
] as const

export type Category = typeof CATEGORIES[number]['value']
export type Priority = typeof PRIORITIES[number]['value']
export type Status = typeof STATUSES[number]['value']
export type Role = typeof ROLES[number]['value']
