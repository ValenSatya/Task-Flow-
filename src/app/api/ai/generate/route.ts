import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY is not set in environment variables." }, { status: 500 });
    }

    const { title, currentDescription } = await req.json();

    if (!title) {
      return NextResponse.json({ error: "Task title is required" }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash" });

    const prompt = `You are an expert project manager and productivity assistant. 
Given a task title and an optional current description, your job is to generate a comprehensive task plan.
Return ONLY a valid JSON object with the following structure:
{
  "description": "A clear, professional 2-3 paragraph description of what needs to be done. If there's a current description, improve it.",
  "subtasks": ["subtask 1", "subtask 2", "subtask 3", "subtask 4", "subtask 5"],
  "technologies": "Comma separated list of technologies, tools, or frameworks that might be needed (e.g. Figma, React, Excel, NodeJS)"
}

Task Title: "${title}"
Current Description: "${currentDescription || ''}"

Ensure your response is valid JSON without any markdown formatting blocks like \`\`\`json.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();
    
    // Clean up potential markdown formatting from Gemini response
    text = text.replace(/```json/gi, '').replace(/```/gi, '').trim();

    try {
      const parsedData = JSON.parse(text);
      return NextResponse.json(parsedData);
    } catch (parseError) {
      console.error("Failed to parse Gemini response:", text);
      return NextResponse.json({ error: "AI returned invalid format" }, { status: 500 });
    }

  } catch (error) {
    console.error("AI Generation Error:", error);
    return NextResponse.json({ error: "Server error during AI generation" }, { status: 500 });
  }
}
