import { NextResponse } from 'next/server';

const MODEL_PROFILES = {
  'vu-nexus': { temperature: 0.2, defaultTopK: 6 },
  'vu-core': { temperature: 0.4, defaultTopK: 4 },
  'vu-flash': { temperature: 0.1, defaultTopK: 3 },
};

export async function POST(request) {
  try {
    const {
      message,
      model = 'vu-core',
      modelName = 'VU Core',
      ragConfig = {},
    } = await request.json();

    const profile = MODEL_PROFILES[model] || MODEL_PROFILES['vu-core'];
    const payload = {
      query: message,
      model,
      collection: ragConfig.collection || 'vu_all',
      top_k: ragConfig.topK || profile.defaultTopK,
      score_threshold: ragConfig.scoreThreshold ?? 0.35,
      temperature: profile.temperature,
    };

    const ragApiUrl = process.env.RAG_API_URL;
    if (ragApiUrl) {
      const ragRes = await fetch(`${ragApiUrl}/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await ragRes.json();
      return NextResponse.json(data, { status: ragRes.status });
    }

    await new Promise((resolve) => setTimeout(resolve, 500));

    const chunks = [
      {
        id: 'c-1',
        source: 'VU_Gwalior_Academic_Handbook.pdf',
        page: 14,
        score: 0.89,
        text: 'Attendance, continuous evaluation weightage, and semester examination guidelines for Vikrant University, Gwalior.',
      },
      {
        id: 'c-2',
        source: 'University_Notice_Board.pdf',
        page: 2,
        score: 0.81,
        text: 'Circulars regarding timetable revisions, examination forms, and scholarship verification windows.',
      },
    ].slice(0, payload.top_k);

    return NextResponse.json({
      reply:
        `**${modelName}** (${payload.collection}, top_k=${payload.top_k})\n\n` +
        `Demo RAG answer for: *"${message}"*. Set \`RAG_API_URL=http://localhost:8000\` in \`.env.local\` to connect your FastAPI/LangChain retriever.`,
      sources: chunks.map((c) => c.source),
      chunks,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to process RAG query.' },
      { status: 500 }
    );
  }
}