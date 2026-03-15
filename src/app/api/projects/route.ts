import { NextResponse } from 'next/server';
import { db } from '@/db';
import { projects, stakeholders } from '@/db/schema';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, description, stakeholderList } = body;

    if (!title || !description || !stakeholderList?.length) {
      return NextResponse.json(
        { error: 'Title, description, and at least one stakeholder are required' },
        { status: 400 }
      );
    }

    const [project] = await db.insert(projects).values({
      title,
      description,
    }).returning();

    const stakeholderRecords = await db.insert(stakeholders).values(
      stakeholderList.map((s: { name: string; email: string; role: string; context?: string }) => ({
        projectId: project.id,
        name: s.name,
        email: s.email,
        role: s.role,
        context: s.context || null,
      }))
    ).returning();

    return NextResponse.json({
      ownerToken: project.ownerToken,
      project: {
        id: project.id,
        title: project.title,
        stakeholders: stakeholderRecords.map((s) => ({
          id: s.id,
          name: s.name,
          role: s.role,
          token: s.token,
        })),
      },
    });
  } catch (error) {
    console.error('Error creating project:', error);
    return NextResponse.json({ error: 'Failed to create project' }, { status: 500 });
  }
}
