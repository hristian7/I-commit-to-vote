import { NextResponse } from 'next/server';
import { db } from '@/db';
import { stakeholders, projects, interviewMessages } from '@/db/schema';
import { eq, asc } from 'drizzle-orm';
import { askClaude } from '@/lib/claude';
import { interviewSystemPrompt } from '@/lib/prompts';

const MAX_QUESTIONS = 15;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const body = await request.json();
    const { content, isLast } = body;

    if (!content?.trim()) {
      return NextResponse.json({ error: 'Answer content is required' }, { status: 400 });
    }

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

    const existingMessages = await db
      .select()
      .from(interviewMessages)
      .where(eq(interviewMessages.stakeholderId, stakeholder.id))
      .orderBy(asc(interviewMessages.questionNumber), asc(interviewMessages.createdAt));

    const lastAiMessage = existingMessages.filter((m) => m.sender === 'ai').pop();
    const currentQuestionNumber = lastAiMessage?.questionNumber || 1;

    // Save stakeholder's answer
    await db.insert(interviewMessages).values({
      stakeholderId: stakeholder.id,
      sender: 'stakeholder',
      content: content.trim(),
      questionNumber: currentQuestionNumber,
    });

    // Complete if: client says it's the last answer, or we hit max questions
    if (isLast || currentQuestionNumber >= MAX_QUESTIONS) {
      await db
        .update(stakeholders)
        .set({ status: 'completed' })
        .where(eq(stakeholders.id, stakeholder.id));

      return NextResponse.json({ complete: true });
    }

    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.id, stakeholder.projectId));

    // Build conversation history for Claude
    const conversationMessages: { role: 'user' | 'assistant'; content: string }[] = [
      { role: 'user', content: 'Please begin the interview with your first question.' },
    ];

    for (const msg of existingMessages) {
      if (msg.sender === 'ai') {
        conversationMessages.push({
          role: 'assistant',
          content: JSON.stringify({
            question: msg.content,
            options: msg.options,
            isLastQuestion: false,
          }),
        });
      } else {
        conversationMessages.push({ role: 'user', content: msg.content });
      }
    }

    // Add the current answer
    conversationMessages.push({ role: 'user', content: content.trim() });

    const systemPrompt = interviewSystemPrompt(
      project.title,
      project.description,
      stakeholder.name,
      stakeholder.role,
      stakeholder.context,
      currentQuestionNumber
    );

    const response = await askClaude(systemPrompt, conversationMessages);

    let parsed;
    try {
      parsed = JSON.parse(response);
    } catch {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse Claude response as JSON');
      }
    }

    const nextQuestionNumber = currentQuestionNumber + 1;

    const [aiMessage] = await db
      .insert(interviewMessages)
      .values({
        stakeholderId: stakeholder.id,
        sender: 'ai',
        content: parsed.question,
        options: parsed.options,
        questionNumber: nextQuestionNumber,
      })
      .returning();

    return NextResponse.json({
      message: {
        id: aiMessage.id,
        sender: 'ai',
        content: parsed.question,
        options: parsed.options,
        questionNumber: nextQuestionNumber,
      },
      isLastQuestion: parsed.isLastQuestion || false,
      complete: false,
    });
  } catch (error) {
    console.error('Error processing interview message:', error);
    return NextResponse.json({ error: 'Failed to process message' }, { status: 500 });
  }
}
