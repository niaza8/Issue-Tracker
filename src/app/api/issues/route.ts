import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const createIssueSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  category: z.enum(['IT', 'HVAC', 'PLUMBING', 'ELECTRICAL', 'FURNITURE', 'OTHER']),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  location: z.string().min(3, 'Location must be at least 3 characters'),
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = createIssueSchema.parse(body)

    const issue = await prisma.issue.create({
      data: {
        ...validatedData,
        reporterId: session.user.id,
      },
      include: {
        reporter: {
          select: { id: true, name: true, email: true },
        },
      },
    })

    // Create initial status history
    await prisma.statusHistory.create({
      data: {
        newStatus: 'OPEN',
        issueId: issue.id,
        changedBy: session.user.id,
        note: 'Issue created',
      },
    })

    return NextResponse.json(issue, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    console.error('Error creating issue:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const priority = searchParams.get('priority')
    const category = searchParams.get('category')
    const assigneeId = searchParams.get('assigneeId')
    const reporterId = searchParams.get('reporterId')
    const search = searchParams.get('search')

    const where: any = {}

    if (status) where.status = status
    if (priority) where.priority = priority
    if (category) where.category = category
    if (assigneeId) where.assigneeId = assigneeId
    if (reporterId) where.reporterId = reporterId

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { location: { contains: search } },
      ]
    }

    const issues = await prisma.issue.findMany({
      where,
      include: {
        reporter: {
          select: { id: true, name: true, email: true },
        },
        assignee: {
          select: { id: true, name: true, email: true },
        },
        _count: {
          select: { comments: true },
        },
      },
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'desc' },
      ],
    })

    return NextResponse.json(issues)
  } catch (error) {
    console.error('Error fetching issues:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
