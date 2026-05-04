import { NextRequest } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export async function POST(req: NextRequest) {
  const { text, lang = "ar" } = await req.json();

  if (!text) {
    return new Response(JSON.stringify({ error: "text is required" }), { status: 400 });
  }

  try {
    const backendRes = await fetch(`${BACKEND_URL}/tts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, lang }),
    });

    if (!backendRes.ok) {
      return new Response(null, { status: 204 });
    }

    const arrayBuffer = await backendRes.arrayBuffer();
    if (arrayBuffer.byteLength < 500) {
      return new Response(null, { status: 204 });
    }

    return new Response(arrayBuffer, {
      status: 200,
      headers: { "Content-Type": "audio/mpeg" },
    });
  } catch {
    return new Response(null, { status: 204 });
  }
}
