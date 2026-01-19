import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const updateIssueSchema = z.object({
  title: z.string().min(5).optional(),
  description: z.string().min(10).optional(),
  category: z.enum(['IT', 'HVAC', 'PLUMBING', 'ELECTRICAL', 'FURNITURE', 'OTHER']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
  status: z.enum(['OPEN', 'IN_PROGRESS', 'ON_HOLD', 'RESOLVED', 'CLOSED']).optional(),
  location: z.string().min(3).optional(),
  assigneeId: z.string().nullable().optional(),
  statusNote: z.string().optional(),
})

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const issue = await prisma.issue.findUnique({
      where: { id: params.id },
      include: {
        reporter: {
          select: { id: true, name: true, email: true, department: true },
        },
        assignee: {
          select: { id: true, name: true, email: true, department: true },
        },
        comments: {
          include: {
            author: {
              select: { id: true, name: true, role: true },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
        statusHistory: {
          orderBy: { changedAt: 'desc' },
        },
      },
    })

    if (!issue) {
      return NextResponse.json({ error: 'Issue not found' }, { status: 404 })
    }

    return NextResponse.json(issue)
  } catch (error) {
    console.error('Error fetching issue:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = updateIssueSchema.parse(body)

    const existingIssue = await prisma.issue.findUnique({
      where: { id: params.id },
    })

    if (!existingIssue) {
      return NextResponse.json({ error: 'Issue not found' }, { status: 404 })
    }

    // Check permissions
    const userRole = session.user.role
    const isReporter = existingIssue.reporterId === session.user.id
    const isAssignee = existingIssue.assigneeId === session.user.id
    const canModify = userRole === 'ADMIN' || userRole === 'TECHNICIAN' || isReporter

    if (!canModify) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Handle status change
    const { statusNote, ...updateData } = validatedData

    if (validatedData.status && validatedData.status !== existingIssue.status) {
      await prisma.statusHistory.create({
        data: {
          oldStatus: existingIssue.status,
          newStatus: validatedData.status,
          issueId: params.id,
          changedBy: session.user.id,
          note: statusNote,
        },
      })

      // Set resolvedAt when resolved
      if (validatedData.status === 'RESOLVED' || validatedData.status === 'CLOSED') {
        (updateData as any).resolvedAt = new Date()
      } else if (existingIssue.resolvedAt) {
        (updateData as any).resolvedAt = null
      }
    }

    const issue = await prisma.issue.update({
      where: { id: params.id },
      data: updateData,
      include: {
        reporter: {
          select: { id: true, name: true, email: true },
        },
        assignee: {
          select: { id: true, name: true, email: true },
        },
      },
    })

    return NextResponse.json(issue)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    console.error('Error updating issue:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Only admins can delete issues
    if (session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    await prisma.issue.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting issue:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
