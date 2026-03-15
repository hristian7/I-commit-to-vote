import { NextResponse } from 'next/server';
import { db } from '@/db';
import { projects, stakeholders, interviewMessages } from '@/db/schema';
import { eq, asc } from 'drizzle-orm';
import { generatePRD } from '@/lib/claude';
import { prdSystemPrompt, prdUserPrompt } from '@/lib/prompts';

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ ownerToken: string }> }
) {
  try {
    const { ownerToken } = await params;

    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.ownerToken, ownerToken));

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const stakeholderList = await db
      .select()
      .from(stakeholders)
      .where(eq(stakeholders.projectId, project.id));

    const allCompleted = stakeholderList.every((s) => s.status === 'completed');
    if (!allCompleted) {
      return NextResponse.json(
        { error: 'All stakeholder interviews must be completed before generating PRD' },
        { status: 400 }
      );
    }

    // Update status to analyzing
    await db
      .update(projects)
      .set({ status: 'analyzing', updatedAt: new Date() })
      .where(eq(projects.id, project.id));

    // Gather all transcripts
    const transcripts = await Promise.all(
      stakeholderList.map(async (s) => {
        const messages = await db
          .select()
          .from(interviewMessages)
          .where(eq(interviewMessages.stakeholderId, s.id))
          .orderBy(asc(interviewMessages.questionNumber), asc(interviewMessages.createdAt));

        return {
          name: s.name,
          role: s.role,
          messages: messages.map((m) => ({
            sender: m.sender,
            content: m.content,
          })),
        };
      })
    );

    const systemPrompt = prdSystemPrompt();
    const userPrompt = prdUserPrompt(project.title, project.description, transcripts);

    const prdContent = await generatePRD(systemPrompt, userPrompt);

    // Save PRD and update status
    await db
      .update(projects)
      .set({
        prdContent,
        status: 'complete',
        updatedAt: new Date(),
      })
      .where(eq(projects.id, project.id));

    return NextResponse.json({ prdContent });
  } catch (error) {
    console.error('Error generating PRD:', error);
    // Reset status on error
    return NextResponse.json({ error: 'Failed to generate PRD' }, { status: 500 });
  }
}
