/**
 * Analyzes an audio file and generates waveform data
 * @param audioUrl - URL or path to the audio file
 * @param samples - Number of waveform samples to generate (default: 100)
 * @returns Promise resolving to normalized waveform data (0-1 range)
 */
export async function generateWaveformData(
  audioUrl: string,
  samples: number = 100
): Promise<number[]> {
  return new Promise((resolve, reject) => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

    // Load the audio file
    fetch(audioUrl)
      .then(response => response.arrayBuffer())
      .then(arrayBuffer => audioContext.decodeAudioData(arrayBuffer))
      .then(audioBuffer => {
        const rawData = audioBuffer.getChannelData(0); // Get first channel
        const blockSize = Math.floor(rawData.length / samples);
        const waveformData: number[] = [];

        for (let i = 0; i < samples; i++) {
          const start = blockSize * i;
          let sum = 0;

          // Calculate RMS (Root Mean Square) for this block
          for (let j = 0; j < blockSize; j++) {
            const sample = rawData[start + j] || 0;
            sum += sample * sample;
          }

          const rms = Math.sqrt(sum / blockSize);
          waveformData.push(rms);
        }

        // Normalize the waveform data to 0-1 range
        const max = Math.max(...waveformData);
        const normalized = waveformData.map(value => {
          const normalizedValue = max > 0 ? value / max : 0;
          // Ensure minimum visibility and apply some curve for better visual
          return Math.max(0.1, Math.min(1, normalizedValue * 1.2));
        });

        audioContext.close();
        resolve(normalized);
      })
      .catch(error => {
        console.error('Error generating waveform:', error);
        audioContext.close();
        reject(error);
      });
  });
}

/**
 * Generates waveform data for multiple audio files
 * @param audioUrls - Array of audio file URLs
 * @param samples - Number of samples per waveform
 * @returns Promise resolving to array of waveform data
 */
export async function generateMultipleWaveforms(
  audioUrls: string[],
  samples: number = 100
): Promise<number[][]> {
  return Promise.all(
    audioUrls.map(url => generateWaveformData(url, samples))
  );
}
