import { NextResponse } from 'next/server';
import { db } from '@/db';
import { stakeholders, projects, interviewMessages } from '@/db/schema';
import { eq, asc } from 'drizzle-orm';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;

    const [stakeholder] = await db
      .select()
      .from(stakeholders)
      .where(eq(stakeholders.token, token));

    if (!stakeholder) {
      return NextResponse.json({ error: 'Interview not found' }, { status: 404 });
    }

    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.id, stakeholder.projectId));

    const messages = await db
      .select()
      .from(interviewMessages)
      .where(eq(interviewMessages.stakeholderId, stakeholder.id))
      .orderBy(asc(interviewMessages.questionNumber), asc(interviewMessages.createdAt));

    return NextResponse.json({
      stakeholder: {
        id: stakeholder.id,
        name: stakeholder.name,
        role: stakeholder.role,
        status: stakeholder.status,
      },
      project: {
        title: project.title,
        description: project.description,
      },
      messages: messages.map((m) => ({
        id: m.id,
        sender: m.sender,
        content: m.content,
        options: m.options,
        questionNumber: m.questionNumber,
      })),
    });
  } catch (error) {
    console.error('Error fetching interview:', error);
    return NextResponse.json({ error: 'Failed to fetch interview' }, { status: 500 });
  }
}
