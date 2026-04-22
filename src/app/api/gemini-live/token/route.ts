import { GoogleGenAI } from "@google/genai";

export const runtime = "nodejs";

export async function POST() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return Response.json(
      {
        error:
          "GEMINI_API_KEY is missing on the server. Add it to .env.local before starting Voice.",
      },
      { status: 500 },
    );
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        apiVersion: "v1alpha",
      },
    });

    const token = await ai.authTokens.create({
      config: {
        expireTime: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        httpOptions: {
          apiVersion: "v1alpha",
        },
        newSessionExpireTime: new Date(Date.now() + 60 * 1000).toISOString(),
        uses: 1,
      },
    });

    if (!token.name) {
      throw new Error("Gemini did not return an ephemeral token name.");
    }

    return Response.json({
      token: token.name,
    });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to create Gemini Live token.",
      },
      { status: 500 },
    );
  }
}
