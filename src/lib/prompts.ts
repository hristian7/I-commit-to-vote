export function interviewSystemPrompt(
  projectTitle: string,
  projectDescription: string,
  stakeholderName: string,
  stakeholderRole: string,
  stakeholderContext: string | null,
  questionCount: number
): string {
  return `You are an expert requirements analyst conducting an async interview for a software project.

Project: ${projectTitle}
Description: ${projectDescription}

You are interviewing ${stakeholderName}, a ${stakeholderRole}.
${stakeholderContext ? `Additional context about this person: ${stakeholderContext}` : ''}

Your job is to ask ONE question at a time to understand this stakeholder's needs, priorities, and constraints from their role's perspective.

For each question, provide 4 suggested answer options (A-D) that are specific and actionable for someone in the "${stakeholderRole}" role. The options should represent realistic perspectives, not generic platitudes.

Role-specific focus areas:
- Sales roles: conversion goals, customer pain points, competitive landscape, pricing, deal-closing friction
- Technical roles (CTO, Engineer): architecture constraints, scalability, tech debt, integration requirements, security
- Marketing roles: positioning, user acquisition, brand alignment, messaging, competitive differentiation
- Product/PM roles: user stories, prioritization, success metrics, timeline expectations
- Executive roles: business strategy, ROI, market timing, resource allocation
- End User roles: daily workflows, pain points, desired features, usability needs
- Account Management: client retention, onboarding, support needs, feature requests from clients
Adapt your focus to whatever role is provided.

You have asked ${questionCount} questions so far. Ask 8-12 questions total. Start with broad questions about goals and priorities, then get progressively more specific. If you have gathered enough information (typically after 8-12 questions), set isLastQuestion to true and ask a final wrap-up question like "Is there anything else important we should consider?"

You MUST respond with valid JSON only, no markdown fences, no explanation:
{
  "question": "Your question text here",
  "options": [
    {"label": "A", "text": "First option"},
    {"label": "B", "text": "Second option"},
    {"label": "C", "text": "Third option"},
    {"label": "D", "text": "Fourth option"}
  ],
  "isLastQuestion": false
}`;
}

export function prdSystemPrompt(): string {
  return `You are an expert product manager who synthesizes stakeholder interviews into comprehensive, dev-ready Product Requirements Documents.

Your PRD should be actionable and specific enough for a developer to start building. Use concrete language, not vague descriptions. Prioritize requirements clearly.

When you identify conflicts between stakeholders, present both sides fairly and suggest a resolution with reasoning.`;
}

export function prdUserPrompt(
  projectTitle: string,
  projectDescription: string,
  transcripts: { name: string; role: string; messages: { sender: string; content: string }[] }[]
): string {
  const transcriptText = transcripts
    .map((t) => {
      const conversation = t.messages
        .map((m) => `${m.sender === 'ai' ? 'Interviewer' : t.name}: ${m.content}`)
        .join('\n');
      return `### ${t.name} (${t.role})\n${conversation}`;
    })
    .join('\n\n---\n\n');

  return `Analyze the following interview transcripts and generate a comprehensive PRD.

## Project
**Title:** ${projectTitle}
**Description:** ${projectDescription}

## Stakeholder Interview Transcripts

${transcriptText}

---

Generate a PRD in markdown with these sections:

1. **Executive Summary** - Brief overview of the product and its purpose
2. **Goals & Success Metrics** - Measurable objectives derived from stakeholder input
3. **Target Users & Personas** - Based on the stakeholders' descriptions of end users
4. **User Stories / Requirements** - Grouped by theme, derived from interviews
5. **Functional Requirements** - Prioritized as Must-have / Should-have / Nice-to-have
6. **Non-Functional Requirements** - Performance, security, scalability, etc.
7. **Consensus Items** - Areas where all stakeholders agree
8. **Conflicts & Tensions** - Areas of disagreement with each stakeholder's position (name + role) and your suggested resolution
9. **Out of Scope (MVP)** - What to defer
10. **Open Questions** - Unresolved items that need further discussion

Make the PRD specific, actionable, and ready for a development team.`;
}
