import { NextResponse } from 'next/server';
import { db } from '@/db';
import { stakeholders, projects, interviewMessages } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { askClaude } from '@/lib/claude';
import { interviewSystemPrompt } from '@/lib/prompts';

export async function POST(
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

    if (stakeholder.status === 'completed') {
      return NextResponse.json({ error: 'Interview already completed' }, { status: 400 });
    }

    if (stakeholder.status === 'in_progress') {
      return NextResponse.json({ error: 'Interview already started' }, { status: 400 });
    }

    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.id, stakeholder.projectId));

    const systemPrompt = interviewSystemPrompt(
      project.title,
      project.description,
      stakeholder.name,
      stakeholder.role,
      stakeholder.context,
      0
    );

    const response = await askClaude(systemPrompt, [
      { role: 'user', content: 'Please begin the interview with your first question.' },
    ]);

    const parsed = JSON.parse(response);

    const [aiMessage] = await db.insert(interviewMessages).values({
      stakeholderId: stakeholder.id,
      sender: 'ai',
      content: parsed.question,
      options: parsed.options,
      questionNumber: 1,
    }).returning();

    await db
      .update(stakeholders)
      .set({ status: 'in_progress' })
      .where(eq(stakeholders.id, stakeholder.id));

    return NextResponse.json({
      message: {
        id: aiMessage.id,
        sender: 'ai',
        content: parsed.question,
        options: parsed.options,
        questionNumber: 1,
      },
    });
  } catch (error) {
    console.error('Error starting interview:', error);
    return NextResponse.json({ error: 'Failed to start interview' }, { status: 500 });
  }
}
