import { NextResponse } from 'next/server';
import { db } from '@/db';
import { projects, stakeholders } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(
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

    return NextResponse.json({
      project: {
        id: project.id,
        title: project.title,
        description: project.description,
        status: project.status,
        prdContent: project.prdContent,
        createdAt: project.createdAt,
      },
      stakeholders: stakeholderList.map((s) => ({
        id: s.id,
        name: s.name,
        email: s.email,
        role: s.role,
        token: s.token,
        status: s.status,
      })),
    });
  } catch (error) {
    console.error('Error fetching project:', error);
    return NextResponse.json({ error: 'Failed to fetch project' }, { status: 500 });
  }
}
