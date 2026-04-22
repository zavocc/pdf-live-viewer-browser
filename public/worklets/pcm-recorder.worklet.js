class PcmRecorderProcessor extends AudioWorkletProcessor {
  process(inputs) {
    const inputChannel = inputs[0]?.[0];

    if (!inputChannel || inputChannel.length === 0) {
      return true;
    }

    const pcm = new Int16Array(inputChannel.length);

    for (let index = 0; index < inputChannel.length; index += 1) {
      const clampedSample = Math.max(-1, Math.min(1, inputChannel[index]));
      pcm[index] =
        clampedSample < 0 ? clampedSample * 0x8000 : clampedSample * 0x7fff;
    }

    this.port.postMessage(pcm.buffer, [pcm.buffer]);

    return true;
  }
}

registerProcessor("pcm-recorder-processor", PcmRecorderProcessor);
