// Class: single-note stacked synth
export default class Synth {
    constructor(ctx, dest, midiNote = 60) {
        this.ctx = ctx;
        // destination for audio (default to speakers if none is passed in)
        this.dest = dest ?? ctx.destination;

        // Core parameters
        this.freqRoot = this.mtof(midiNote); // convert MIDI note to Hz
        this.attack = 0.04;   // envelope attack time (sec)
        this.decay = 0.15;    // decay time (sec)
        this.sustain = 0.6;   // sustain level (fraction of peak)
        this.release = 0.3;   // release time (sec)
        this.detuneCents = 8; // cents detune for second saw oscillator
        this.maxGain = 0.25;  // maximum loudness (acts like velocity scaling)

        // --- Audio Nodes ---

        // Master gain node (acts as local fader for this note)
        this.master = new GainNode(ctx, { gain: 1.0 });

        // Envelope gain node (controls volume over time: ADSR)
        this.env = new GainNode(ctx, { gain: 0.0 });

        // Filter for shaping tone
        this.filter = new BiquadFilterNode(ctx, {
            type: "lowpass",   // filter type
            frequency: 1500,   // cutoff frequency
            Q: 0.8             // resonance
        });

        // --- Oscillators ---

        // Sawtooth oscillator 1 at root frequency
        this.saw1 = new OscillatorNode(ctx, {
            type: "sawtooth",
            frequency: this.freqRoot
        });

        // Sawtooth oscillator 2, slightly detuned for chorus effect
        this.saw2 = new OscillatorNode(ctx, {
            type: "sawtooth",
            frequency: this.freqRoot,
            detune: this.detuneCents // detune in cents
        });

        // Sine oscillator an octave below root (sub oscillator)
        this.sineSub = new OscillatorNode(ctx, {
            type: "sine",
            frequency: this.freqRoot * 0.5
        });

        // Triangle oscillator a perfect fifth above root
        this.triFifth = new OscillatorNode(ctx, {
            type: "triangle",
            frequency: this.freqRoot * 1.5
        });

        // --- Mixing levels for each partial ---
        this.mixSaw1 = new GainNode(ctx, { gain: 0.5 });
        this.mixSaw2 = new GainNode(ctx, { gain: 0.5 });
        this.mixSine = new GainNode(ctx, { gain: 0.35 });
        this.mixTri  = new GainNode(ctx, { gain: 0.35 });

        // --- Routing ---
        // Oscillators -> partial gain -> filter -> envelope -> master -> destination
        this.saw1.connect(this.mixSaw1);
        this.saw2.connect(this.mixSaw2);
        this.sineSub.connect(this.mixSine);
        this.triFifth.connect(this.mixTri);

        this.mixSaw1.connect(this.filter);
        this.mixSaw2.connect(this.filter);
        this.mixSine.connect(this.filter);
        this.mixTri.connect(this.filter);

        this.filter.connect(this.env).connect(this.master).connect(this.dest);
    }

    // MIDI note to frequency (Hz) conversion
    mtof(mn) {
        return 440 * Math.pow(2, (mn - 69) / 12);
    };

    // Start note with velocity (0..1)
    start(velocity = 1.0) {
        const now = this.ctx.currentTime;

        // Scale velocity by maxGain
        const peak = Math.max(0, Math.min(1, velocity)) * this.maxGain;

        // Clear previous automation and set envelope
        this.env.gain.cancelScheduledValues(now);
        this.env.gain.setValueAtTime(0.0, now);                        // start silent
        this.env.gain.linearRampToValueAtTime(peak, now + this.attack); // attack
        this.env.gain.linearRampToValueAtTime(
            peak * this.sustain,
            now + this.attack + this.decay
        ); // decay -> sustain

        // Start oscillators now
        this.saw1.start(now);
        this.saw2.start(now);
        this.sineSub.start(now);
        this.triFifth.start(now);
    }

    // Release and stop the note
    stop() {
        const now = this.ctx.currentTime;

        // Clear automation and start release from current value
        this.env.gain.cancelScheduledValues(now);
        const current = this.env.gain.value;
        this.env.gain.setValueAtTime(current, now);
        this.env.gain.linearRampToValueAtTime(0.0, now + this.release);

        // Stop oscillators after release is finished
        const stopAt = now + this.release + 0.02; // add slight padding
        this.saw1.stop(stopAt);
        this.saw2.stop(stopAt);
        this.sineSub.stop(stopAt);
        this.triFifth.stop(stopAt);
    }
}
