type Kind = 'piano' | 'guitar'
type Voice = { release: (fast?: boolean) => void }

const voices = new Set<Voice>()
const buses = new Map<Kind, { analyser: AnalyserNode, data: Float32Array<ArrayBuffer> }>()
let context: AudioContext | undefined
let master: GainNode | undefined
let noise: AudioBuffer
let volume = .7

/** Twelve-tone equal temperament, concert A at 440 Hz. */
export function frequency(midi: number) {
  return 440 * 2 ** ((midi - 69) / 12)
}

function unavailable() {
  document.dispatchEvent(new Event('instrument-error'))
}

// Audio is initialized synchronously by the first user gesture, including a strum.
function init() {
  const Audio = window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Audio) throw new Error('Web Audio unavailable')
  const audio = new Audio({ latencyHint: 'interactive' })
  const output = audio.createGain()
  output.gain.value = volume
  const limiter = audio.createDynamicsCompressor()
  limiter.threshold.value = -10
  limiter.knee.value = 6
  limiter.ratio.value = 12
  limiter.attack.value = .003
  limiter.release.value = .16
  output.connect(limiter).connect(audio.destination)
  for (const kind of ['piano', 'guitar'] as const) {
    const analyser = audio.createAnalyser()
    analyser.fftSize = 1024
    analyser.connect(output)
    buses.set(kind, { analyser, data: new Float32Array(analyser.fftSize) })
  }
  noise = audio.createBuffer(1, Math.ceil(audio.sampleRate * .05), audio.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  master = output
  return audio
}

export function waveform(kind: Kind) {
  const bus = buses.get(kind)
  if (!bus) return
  bus.analyser.getFloatTimeDomainData(bus.data)
  return bus.data
}

// Keep the fundamental exact. Each overtone has its own decay. A stiff piano
// string stretches higher partials, while a pluck excites a different spectrum.
const partials = {
  piano: [[1, 1, 1], [2.001, .52, .78], [3.004, .24, .58], [4.01, .16, .38],
          [5.02, .09, .25], [7.05, .05, .14], [10.14, .025, .08]],
  guitar: [[1, 1, 1], [2, .73, .65], [3, .43, .48], [4, .17, .33],
           [6, .16, .23], [7, .12, .17], [8, .07, .13], [12, .05, .09]],
}

export function playNote(kind: Kind, midi: number, velocity = .8): () => void {
  try {
    context ??= init()
    if (context.state !== 'running') void context.resume().catch(unavailable)
  } catch {
    unavailable()
    return () => {}
  }
  const audio = context
  const piano = kind === 'piano'
  const hz = frequency(midi)
  const start = audio.currentTime
  const duration = Math.min(7, (piano ? 5.4 : 3.8) * (220 / hz) ** .24)
  const attack = piano ? .005 : .002
  const peak = Math.min(1, Math.max(0, velocity)) * (piano ? .17 : .14)
  const output = audio.createGain()
  output.connect(buses.get(kind)!.analyser)
  const sources: AudioScheduledSourceNode[] = []

  // Damp a repeated string and retire oldest voices before allocating more.
  if (!piano) {
    const previous = ringing.get(midi)
    previous?.release(true)
  }
  if (voices.size >= 16) voices.values().next().value?.release(true)

  const voice: Voice = {
    release(fast = false) {
      if (!voices.delete(voice)) return
      if (ringing.get(midi) === voice) ringing.delete(midi)
      // Even a very quick tap gets a complete attack before the damper falls.
      const at = fast ? audio.currentTime : Math.max(start + .085, audio.currentTime)
      const fade = fast ? .024 : .22
      output.gain.setValueAtTime(1, at)
      output.gain.exponentialRampToValueAtTime(.0001, at + fade)
      for (const source of sources) source.stop(at + fade + .005)
    },
  }
  voices.add(voice)
  if (!piano) ringing.set(midi, voice)

  for (const [ratio, weight, decay] of partials[kind]) {
    if (hz * ratio >= audio.sampleRate * .48) continue
    const oscillator = audio.createOscillator()
    const partial = audio.createGain()
    oscillator.frequency.value = hz * ratio
    const level = peak * weight
    const end = start + duration * decay
    partial.gain.setValueAtTime(0, start)
    partial.gain.linearRampToValueAtTime(level, start + attack)
    partial.gain.exponentialRampToValueAtTime(Math.max(.00001, level * (piano ? .38 : .55)), start + .16 * decay)
    partial.gain.exponentialRampToValueAtTime(.00001, end)
    oscillator.connect(partial).connect(output)
    oscillator.start(start)
    oscillator.stop(end + .01)
    sources.push(oscillator)
  }
  // A short, filtered hammer or pick transient, shared noise buffer per context.
  const hit = audio.createBufferSource()
  hit.buffer = noise
  const filter = audio.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = piano ? 1050 : 2800
  filter.Q.value = piano ? 1.1 : .65
  const strike = audio.createGain()
  strike.gain.setValueAtTime(peak * (piano ? .14 : .4), start)
  strike.gain.exponentialRampToValueAtTime(.00001, start + (piano ? .042 : .024))
  hit.connect(filter).connect(strike).connect(output)
  hit.start(start)
  sources[0].onended = () => {
    output.disconnect()
    voices.delete(voice)
    if (ringing.get(midi) === voice) ringing.delete(midi)
  }
  return () => voice.release()
}

const ringing = new Map<number, Voice>()

export function stopAll() {
  for (const voice of voices) voice.release(true)
}

export function setVolume(value: number) {
  volume = Math.max(0, Math.min(1, value))
  if (master && context) master.gain.setTargetAtTime(volume, context.currentTime, .012)
}
