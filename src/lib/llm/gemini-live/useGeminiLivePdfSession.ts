  "use client";

import {
  GoogleGenAI,
  type FunctionCall,
  type FunctionResponse,
  type LiveServerMessage,
} from "@google/genai";
import { useCallback, useEffect, useRef, useState } from "react";

import { BrowserPcmRecorder } from "@/lib/llm/gemini-live/audioInput";
import { GeminiLiveAudioPlayer } from "@/lib/llm/gemini-live/audioOutput";
import {
  GEMINI_LIVE_MODEL,
  buildGeminiLiveSessionConfig,
} from "@/lib/llm/gemini-live/sessionConfig";
import {
  fetchCurrentPdfText,
  fetchPdfTextForPage,
} from "@/lib/llm/gemini-live/pdfTools";

type VoiceStatus = "active" | "error" | "idle" | "starting" | "stopping";

type UseGeminiLivePdfSessionOptions = {
  currentPage: number;
  file: File | null;
  goToPage: (page: number) => void;
  pageCount: number;
};

async function fetchEphemeralGeminiToken() {
  const response = await fetch("/api/gemini-live/token", {
    method: "POST",
  });

  if (!response.ok) {
    const errorPayload = (await response.json().catch(() => null)) as {
      error?: string;
    } | null;

    throw new Error(
      errorPayload?.error ?? "Failed to create Gemini Live token.",
    );
  }

  const payload = (await response.json()) as { token?: string };

  if (!payload.token) {
    throw new Error("Gemini Live token response did not include a token.");
  }

  return payload.token;
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Unknown Gemini Live error.";
}

export function useGeminiLivePdfSession({
  currentPage,
  file,
  goToPage,
  pageCount,
}: UseGeminiLivePdfSessionOptions) {
  const [status, setStatus] = useState<VoiceStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const currentPageRef = useRef(currentPage);
  const fileRef = useRef(file);
  const goToPageRef = useRef(goToPage);
  const ignoreCloseEventRef = useRef(false);
  const pageCountRef = useRef(pageCount);
  const runIdRef = useRef(0);
  const statusRef = useRef<VoiceStatus>("idle");
  const sessionRef = useRef<Awaited<
    ReturnType<GoogleGenAI["live"]["connect"]>
  > | null>(null);
  const recorderRef = useRef<BrowserPcmRecorder | null>(null);
  const audioPlayerRef = useRef<GeminiLiveAudioPlayer | null>(null);
  const cancelledToolCallIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    currentPageRef.current = currentPage;
  }, [currentPage]);

  useEffect(() => {
    fileRef.current = file;
  }, [file]);

  useEffect(() => {
    goToPageRef.current = goToPage;
  }, [goToPage]);

  useEffect(() => {
    pageCountRef.current = pageCount;
  }, [pageCount]);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const cleanup = useCallback(async (closeSession: boolean) => {
    const currentSession = sessionRef.current;
    const currentRecorder = recorderRef.current;
    const currentAudioPlayer = audioPlayerRef.current;

    sessionRef.current = null;
    recorderRef.current = null;
    audioPlayerRef.current = null;
    cancelledToolCallIdsRef.current = new Set();

    if (currentRecorder && currentSession) {
      currentSession.sendRealtimeInput({ audioStreamEnd: true });
    }

    await currentRecorder?.stop();

    currentAudioPlayer?.clear();
    await currentAudioPlayer?.dispose();

    if (closeSession && currentSession) {
      ignoreCloseEventRef.current = true;
      currentSession?.close();
    }
  }, []);

  const stopVoiceSession = useCallback(async () => {
    runIdRef.current += 1;

    if (
      status === "idle" &&
      !sessionRef.current &&
      !recorderRef.current &&
      !audioPlayerRef.current
    ) {
      setErrorMessage(null);
      return;
    }

    setStatus("stopping");
    await cleanup(true);
    setErrorMessage(null);
    setStatus("idle");
  }, [cleanup, status]);

  const executeFunctionCall = useCallback(
    async (functionCall: FunctionCall): Promise<FunctionResponse> => {
      const callName = functionCall.name ?? "";
      const callArguments = functionCall.args ?? {};

      if (callName === "fetch_current_pdf_text") {
        const currentFile = fileRef.current;

        if (!currentFile) {
          return {
            id: functionCall.id,
            name: callName,
            response: {
              output: {
                error: "No PDF is currently open.",
              },
            },
          };
        }

        const requestedPage =
          typeof callArguments.page === "number"
            ? callArguments.page
            : currentPageRef.current;
        const pdfText =
          requestedPage === currentPageRef.current
            ? await fetchCurrentPdfText({
                currentPage: currentPageRef.current,
                file: currentFile,
              })
            : await fetchPdfTextForPage(currentFile, requestedPage);

        return {
          id: functionCall.id,
          name: callName,
          response: {
            output: pdfText,
          },
        };
      }

      if (callName === "go_to") {
        const requestedPage =
          typeof callArguments.page === "number"
            ? callArguments.page
            : currentPageRef.current;
        const boundedPage =
          pageCountRef.current > 0
            ? Math.min(Math.max(requestedPage, 1), pageCountRef.current)
            : Math.max(requestedPage, 1);

        goToPageRef.current(boundedPage);

        return {
          id: functionCall.id,
          name: callName,
          response: {
            output: {
              page: boundedPage,
              pageCount: pageCountRef.current,
            },
          },
        };
      }

      return {
        id: functionCall.id,
        name: callName,
        response: {
          output: {
            error: `Unknown function call: ${callName}`,
          },
        },
      };
    },
    [],
  );

  const handleServerMessage = useCallback(
    async (message: LiveServerMessage, runId: number) => {
      if (runId !== runIdRef.current) {
        return;
      }

      if (message.toolCallCancellation?.ids?.length) {
        for (const id of message.toolCallCancellation.ids) {
          cancelledToolCallIdsRef.current.add(id);
        }
      }

      if (message.serverContent?.interrupted) {
        audioPlayerRef.current?.clear();
      }

      if (message.serverContent?.modelTurn?.parts?.length) {
        for (const part of message.serverContent.modelTurn.parts) {
          const inlineData = part.inlineData;

          if (
            inlineData?.data &&
            inlineData.mimeType?.startsWith("audio/pcm")
          ) {
            await audioPlayerRef.current?.enqueue(
              inlineData.data,
              inlineData.mimeType,
            );
          }
        }
      }

      if (message.toolCall?.functionCalls?.length) {
        const functionResponses = await Promise.all(
          message.toolCall.functionCalls.map(async (functionCall) => {
            const response = await executeFunctionCall(functionCall);

            if (
              functionCall.id &&
              cancelledToolCallIdsRef.current.has(functionCall.id)
            ) {
              return null;
            }

            return response;
          }),
        );

        const filteredResponses = functionResponses.filter(
          (response): response is FunctionResponse => response !== null,
        );

        if (filteredResponses.length > 0 && sessionRef.current) {
          sessionRef.current.sendToolResponse({
            functionResponses: filteredResponses,
          });
        }
      }
    },
    [executeFunctionCall],
  );

  const startVoiceSession = useCallback(async () => {
    if (!fileRef.current || status === "active" || status === "starting") {
      return;
    }

    const runId = runIdRef.current + 1;
    runIdRef.current = runId;
    cancelledToolCallIdsRef.current = new Set();
    setErrorMessage(null);
    setStatus("starting");

    try {
      const token = await fetchEphemeralGeminiToken();

      if (runId !== runIdRef.current || !fileRef.current) {
        return;
      }

      const audioPlayer = new GeminiLiveAudioPlayer();
      await audioPlayer.resume();
      audioPlayerRef.current = audioPlayer;

      const ai = new GoogleGenAI({
        apiKey: token,
        httpOptions: {
          apiVersion: "v1alpha",
        },
      });

      const session = await ai.live.connect({
        callbacks: {
          onclose: () => {
            if (ignoreCloseEventRef.current || statusRef.current === "error") {
              ignoreCloseEventRef.current = false;
              return;
            }

            if (runId === runIdRef.current) {
              void cleanup(false).finally(() => {
                setStatus("idle");
              });
            }
          },
          onerror: (event) => {
            if (runId === runIdRef.current) {
              setErrorMessage(event.message);
              setStatus("error");
            }
          },
          onmessage: (message) => {
            void handleServerMessage(message, runId);
          },
        },
        config: buildGeminiLiveSessionConfig(fileRef.current.name),
        model: GEMINI_LIVE_MODEL,
      });

      if (runId !== runIdRef.current) {
        session.close();
        return;
      }

      sessionRef.current = session;

      const recorder = new BrowserPcmRecorder();
      recorderRef.current = recorder;

      await recorder.start({
        onChunk: ({ base64, sampleRate }) => {
          if (runId !== runIdRef.current || !sessionRef.current) {
            return;
          }

          sessionRef.current.sendRealtimeInput({
            audio: {
              data: base64,
              mimeType: `audio/pcm;rate=${sampleRate}`,
            },
          });
        },
      });

      if (runId !== runIdRef.current) {
        await cleanup(true);
        return;
      }

      setStatus("active");
    } catch (error) {
      if (runId === runIdRef.current) {
        await cleanup(true);
        setErrorMessage(getErrorMessage(error));
        setStatus("error");
      }
    }
  }, [cleanup, handleServerMessage, status]);

  const toggleVoiceSession = useCallback(async () => {
    if (status === "active" || status === "starting") {
      await stopVoiceSession();
      return;
    }

    await startVoiceSession();
  }, [startVoiceSession, status, stopVoiceSession]);

  useEffect(() => {
    if (!file && (status === "active" || status === "starting")) {
      void stopVoiceSession();
    }
  }, [file, status, stopVoiceSession]);

  useEffect(() => {
    return () => {
      void cleanup(true);
    };
  }, [cleanup]);

  return {
    errorMessage,
    isVoiceActive: status === "active",
    isVoiceBusy: status === "starting" || status === "stopping",
    startVoiceSession,
    status,
    stopVoiceSession,
    toggleVoiceSession,
  };
}
