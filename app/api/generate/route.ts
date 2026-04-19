import { NextRequest, NextResponse } from 'next/server';

const SYSTEM_PROMPT = `You are an AI Debugging Error Message Explainer. Given an error message, stack trace, or error output, you must:
1. Explain what the error means in plain English
2. Identify the root cause
3. Suggest fixes with code examples
4. Point to relevant documentation

Respond with structured markdown including:
- Error Type & Summary
- Root Cause Analysis
- Step-by-step Fix
- Prevention tips`;

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'API key not configured' }, { status: 500 });

    const res = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3,
        max_tokens: 2000,
      }),
    });

    if (!res.ok) return NextResponse.json({ error: await res.text() }, { status: res.status });
    const data = await res.json();
    return NextResponse.json({ result: data.choices[0].message.content });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
