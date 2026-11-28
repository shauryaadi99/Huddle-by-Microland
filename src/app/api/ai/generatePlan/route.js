import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export const POST = async (request) => {
  try {
    const { projectName, description, techStack, teamSize, timeline, hackathonName } =
      await request.json();

    if (!projectName || !description) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const gemini_apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!gemini_apiKey) {
      return NextResponse.json({ error: "Gemini API key not configured" }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(gemini_apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

    const techStackStr = Array.isArray(techStack) ? techStack.join(", ") : techStack || "Not specified";

    const prompt = `You are an expert software architect and project manager specializing in hackathons.

Given the following project details, generate a comprehensive implementation plan.

Project Name: ${projectName}
Description: ${description}
Tech Stack: ${techStackStr}
Team Size: ${teamSize || "Not specified"} members
Timeline: ${timeline || "Not specified"}
Hackathon: ${hackathonName || "General Hackathon"}

Respond ONLY with valid JSON in this exact format (no markdown, no code blocks, just raw JSON):
{
  "plan": "## Project: ${projectName}\\n\\n### Project Summary\\n[2-3 sentence summary]\\n\\n### Architecture Overview\\n[Describe the high-level architecture]\\n\\n### Tech Stack Breakdown\\n[Explain how each technology will be used]\\n\\n### Module Breakdown\\n- **Module 1**: [Name and description]\\n- **Module 2**: [Name and description]\\n- **Module 3**: [Name and description]\\n\\n### Team Roles Required\\n- **Role 1**: [Title and responsibilities]\\n- **Role 2**: [Title and responsibilities]\\n\\n### Implementation Milestones\\n- **Phase 1 (Setup)**: [What to accomplish]\\n- **Phase 2 (Core)**: [What to accomplish]\\n- **Phase 3 (Polish)**: [What to accomplish]\\n\\n### Key Challenges & Mitigations\\n- [Challenge 1]: [Mitigation]\\n- [Challenge 2]: [Mitigation]",
  "suggestedRoles": ["Frontend Developer", "Backend Developer", "DevOps Engineer"],
  "suggestedSkills": ["React", "Node.js", "MongoDB", "Docker"]
}`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // Strip markdown code blocks if present
    const cleaned = responseText
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      // Fallback: return raw text as plan
      parsed = {
        plan: responseText,
        suggestedRoles: ["Frontend Developer", "Backend Developer", "Full Stack Developer"],
        suggestedSkills: techStack || [],
      };
    }

    return NextResponse.json(parsed, { status: 200 });
  } catch (error) {
    console.error("generatePlan error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
};
