"use client";

function base64ToBytes(base64: string) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

function parseSampleRate(mimeType?: string) {
  const matchedRate = mimeType?.match(/rate=(\d+)/i);

  return matchedRate ? Number.parseInt(matchedRate[1], 10) : 24_000;
}

function decodePcm16(base64: string) {
  const bytes = base64ToBytes(base64);
  const pcm = new Int16Array(
    bytes.buffer,
    bytes.byteOffset,
    bytes.byteLength / 2,
  );
  const audioData = new Float32Array(pcm.length);

  for (let index = 0; index < pcm.length; index += 1) {
    audioData[index] = pcm[index] / 0x8000;
  }

  return audioData;
}

export class GeminiLiveAudioPlayer {
  private audioContext: AudioContext | null = null;
  private activeSources = new Set<AudioBufferSourceNode>();
  private nextPlaybackTime = 0;

  async resume() {
    if (!this.audioContext) {
      this.audioContext = new AudioContext({ sampleRate: 24_000 });
    }

    if (this.audioContext.state !== "running") {
      await this.audioContext.resume();
    }
  }

  async enqueue(base64: string, mimeType?: string) {
    if (!base64) {
      return;
    }

    await this.resume();

    if (!this.audioContext) {
      return;
    }

    const sampleRate = parseSampleRate(mimeType);
    const audioData = decodePcm16(base64);
    const audioBuffer = this.audioContext.createBuffer(
      1,
      audioData.length,
      sampleRate,
    );
    const source = this.audioContext.createBufferSource();

    audioBuffer.copyToChannel(audioData, 0);
    source.buffer = audioBuffer;
    source.connect(this.audioContext.destination);

    const startTime = Math.max(
      this.audioContext.currentTime + 0.02,
      this.nextPlaybackTime,
    );

    source.start(startTime);
    this.nextPlaybackTime = startTime + audioBuffer.duration;
    this.activeSources.add(source);

    source.onended = () => {
      this.activeSources.delete(source);
    };
  }

  clear() {
    for (const source of this.activeSources) {
      try {
        source.stop();
      } catch {
        // Ignore sources that have already ended.
      }
    }

    this.activeSources.clear();

    if (this.audioContext) {
      this.nextPlaybackTime = this.audioContext.currentTime;
    } else {
      this.nextPlaybackTime = 0;
    }
  }

  async dispose() {
    this.clear();

    if (this.audioContext) {
      await this.audioContext.close();
    }

    this.audioContext = null;
    this.nextPlaybackTime = 0;
  }
}
