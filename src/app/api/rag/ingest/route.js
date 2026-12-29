import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const formData = await request.formData();
    const files = formData.getAll('files');

    if (!files.length) {
      return NextResponse.json({ error: 'No files provided.' }, { status: 400 });
    }

    const ragApiUrl = process.env.RAG_API_URL;
    if (ragApiUrl) {
      const upstream = await fetch(`${ragApiUrl}/ingest`, {
        method: 'POST',
        body: formData,
      });
      const data = await upstream.json();
      return NextResponse.json(data, { status: upstream.status });
    }

    // Fallback metadata when Python/LangChain ingestion server isn't running yet
    const ingested = files.map((file, i) => ({
      id: `${Date.now()}-${i}`,
      name: file.name,
      size: file.size,
      chunks: Math.max(1, Math.ceil(file.size / 4096)),
      status: 'staged-local',
    }));

    return NextResponse.json({ documents: ingested });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to ingest documents.' },
      { status: 500 }
    );
  }
}