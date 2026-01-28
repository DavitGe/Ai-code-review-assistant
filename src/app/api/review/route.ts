import { NextResponse } from "next/server";
import OpenAI from "openai";
import { ReviewSchema } from "@/lib/reviewSchema";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/prompts";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const userPrompt = buildUserPrompt(body);

    const completion = await client.chat.completions.create({
      model: "gpt-3.5-turbo",
      temperature: 0.2,
      messages: [
        { role: "system", content: buildSystemPrompt() },
        { role: "user", content: userPrompt }
      ]
    });

    const content = completion.choices[0].message.content;
    const parsed = JSON.parse(content!);

    // Validate AI output
    const validated = ReviewSchema.parse(parsed);

    return NextResponse.json(validated);
  } catch (err: any) {
    return NextResponse.json(
      { error: "Invalid AI response", details: err.message },
      { status: 400 }
    );
  }
}
