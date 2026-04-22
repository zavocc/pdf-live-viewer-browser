import {
  ActivityHandling,
  Modality,
  type LiveConnectConfig,
} from "@google/genai";

import { buildGeminiLiveSystemPrompt } from "@/lib/llm/gemini-live/systemPrompt";
import { GEMINI_LIVE_PDF_TOOLS } from "@/lib/llm/gemini-live/tools";

export const GEMINI_LIVE_MODEL = "gemini-3.1-flash-live-preview";

export function buildGeminiLiveSessionConfig(
  fileName: string,
): LiveConnectConfig {
  return {
    inputAudioTranscription: {},
    outputAudioTranscription: {},
    responseModalities: [Modality.AUDIO],
    realtimeInputConfig: {
      activityHandling: ActivityHandling.START_OF_ACTIVITY_INTERRUPTS,
      automaticActivityDetection: {
        disabled: false,
        prefixPaddingMs: 100,
        silenceDurationMs: 550,
      },
    },
    speechConfig: {
      voiceConfig: {
        prebuiltVoiceConfig: {
          voiceName: 'Iapetus'
        }
      }
    },
    systemInstruction: {
      parts: [{ text: buildGeminiLiveSystemPrompt(fileName) }],
    },
    temperature: 0.25,
    tools: GEMINI_LIVE_PDF_TOOLS,
  };
}
