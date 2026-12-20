let context: AudioContext | undefined
export let sound = false

export function toggleSound() {
  if (!context) {
    context = new AudioContext()
    const gain = context.createGain()
    gain.gain.value = 0.017
    gain.connect(context.destination)
    // Slow beating pairs make a quiet, evolving city ambience.
    for (const frequency of [73.42, 73.58, 110, 146.83, 220.25, 277.18]) {
      const tone = context.createOscillator()
      tone.frequency.value = frequency
      tone.connect(gain)
      tone.start()
    }
  }
  sound = !sound
  if (sound) void context.resume()
  else void context.suspend()
  ping()
  return sound
}

export function ping() {
  if (!sound || !context) return
  const time = context.currentTime
  const tone = context.createOscillator()
  const gain = context.createGain()
  tone.frequency.value = 587.3
  tone.frequency.setValueAtTime(880, time + 0.045)
  gain.gain.setValueAtTime(0.045, time)
  gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.23)
  gain.connect(context.destination)
  tone.connect(gain)
  tone.start()
  tone.stop(time + 0.24)
}
