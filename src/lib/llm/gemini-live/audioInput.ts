"use client";

type BrowserPcmRecorderChunk = {
  base64: string;
  sampleRate: number;
};

type BrowserPcmRecorderHandlers = {
  onChunk: (chunk: BrowserPcmRecorderChunk) => void;
};

function arrayBufferToBase64(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x8000;

  for (let index = 0; index < bytes.length; index += chunkSize) {
    const chunk = bytes.subarray(index, index + chunkSize);
    binary += String.fromCharCode(...chunk);
  }

  return btoa(binary);
}

export class BrowserPcmRecorder {
  private audioContext: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private stream: MediaStream | null = null;
  private workletNode: AudioWorkletNode | null = null;

  async start({ onChunk }: BrowserPcmRecorderHandlers) {
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        autoGainControl: true,
        channelCount: 1,
        echoCancellation: true,
        noiseSuppression: true,
      },
    });

    this.audioContext = new AudioContext();
    await this.audioContext.audioWorklet.addModule(
      "/worklets/pcm-recorder.worklet.js",
    );

    this.sourceNode = this.audioContext.createMediaStreamSource(this.stream);
    this.workletNode = new AudioWorkletNode(
      this.audioContext,
      "pcm-recorder-processor",
    );
    this.gainNode = this.audioContext.createGain();
    this.gainNode.gain.value = 0;

    this.workletNode.port.onmessage = (event: MessageEvent<ArrayBuffer>) => {
      if (!(event.data instanceof ArrayBuffer) || !this.audioContext) {
        return;
      }

      onChunk({
        base64: arrayBufferToBase64(event.data),
        sampleRate: this.audioContext.sampleRate,
      });
    };

    this.sourceNode.connect(this.workletNode);
    this.workletNode.connect(this.gainNode);
    this.gainNode.connect(this.audioContext.destination);

    await this.audioContext.resume();
  }

  async stop() {
    this.workletNode?.port.close();
    this.sourceNode?.disconnect();
    this.workletNode?.disconnect();
    this.gainNode?.disconnect();

    this.stream?.getTracks().forEach((track) => track.stop());

    if (this.audioContext) {
      await this.audioContext.close();
    }

    this.audioContext = null;
    this.gainNode = null;
    this.sourceNode = null;
    this.stream = null;
    this.workletNode = null;
  }
}
