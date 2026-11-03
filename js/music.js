// Background music, written as little step patterns. Each token is one step:
// a note (A4, F#5, Bb3), a chord (G3+B3+D4), '.' for a rest, or a drum hit (k kick, s snare, h hat).
// step = how many beats one token lasts. dur = how many steps a note rings for.
// Drop a real recording at assets/music/<name>.mp3 and it plays instead of the synth version.

export const SONGS = {
  // the Meadow: bouncy and warm
  meadow: { bpm: 108, step: 0.5, tracks: [
    { wave: 'triangle', vol: 0.085, dur: 1.6, notes: `
      A4 . C5 . F5 . E5 C5   D5 . . F5 E5 D5 C5 .   D5 . Bb4 . F4 . G4 A4   G4 . . . C5 . . .
      A4 . C5 . F5 . G5 A5   G5 . E5 . C5 . E5 .    D5 C5 Bb4 D5 C5 Bb4 A4 G4   F4 . . . . . . .` },
    { wave: 'sine', vol: 0.03, dur: 0.9, notes: `
      F3 A3 C4 A3 F3 A3 C4 A3   D3 F3 A3 F3 D3 F3 A3 F3   Bb2 D3 F3 D3 Bb2 D3 F3 D3   C3 E3 G3 E3 C3 E3 G3 E3
      F3 A3 C4 A3 F3 A3 C4 A3   A2 C3 E3 C3 A2 C3 E3 C3   Bb2 D3 F3 D3 C3 E3 G3 E3   F3 A3 C4 A3 F3 . . .` },
    { wave: 'triangle', vol: 0.1, dur: 3, notes: `
      F2 . . . C3 . . .   D2 . . . A2 . . .   Bb1 . . . F2 . . .   C2 . . . G2 . . .
      F2 . . . C3 . . .   A1 . . . E2 . . .   Bb1 . . . C2 . . .   F2 . . . F2 . . .` },
    { drum: true, vol: 0.5, notes: 'k . h . s . h h' },
  ] },

  // Pottsfield: an old-timey harvest waltz (oom-pah-pah)
  pottsfield: { bpm: 150, step: 1, tracks: [
    { wave: 'square', vol: 0.04, dur: 0.8, notes: `
      B4 . D5   E5 D5 C5   B4 . G4   A4 . .   B4 C5 D5   E5 . G5   F#5 E5 D5   G5 . .
      E5 . G5   B5 . G5    E5 D5 C5  G4 . C5  D5 . B4   A4 B4 C5  D5 C5 A4    G4 . .` },
    { wave: 'triangle', vol: 0.03, dur: 0.5, notes: `
      . G3+B3+D4 G3+B3+D4   . G3+C4+E4 G3+C4+E4   . G3+B3+D4 G3+B3+D4   . F#3+A3+D4 F#3+A3+D4
      . G3+B3+D4 G3+B3+D4   . G3+C4+E4 G3+C4+E4   . F#3+A3+D4 F#3+A3+D4   . G3+B3+D4 G3+B3+D4
      . G3+B3+E4 G3+B3+E4   . G3+B3+E4 G3+B3+E4   . G3+C4+E4 G3+C4+E4   . G3+C4+E4 G3+C4+E4
      . G3+B3+D4 G3+B3+D4   . F#3+A3+D4 F#3+A3+D4   . F#3+A3+D4 F#3+A3+D4   . G3+B3+D4 G3+B3+D4` },
    { wave: 'triangle', vol: 0.1, dur: 1, notes: `
      G2 . .  C3 . .  G2 . .  D2 . .  G2 . .  C3 . .  D2 . .  G2 . .
      E2 . .  E2 . .  C3 . .  C3 . .  G2 . .  D2 . .  D2 . .  G2 . .` },
    { drum: true, vol: 0.35, notes: 'k h h' },
  ] },

  // the Garden Wall at night: a slow music box
  night: { bpm: 76, step: 0.5, tracks: [
    { wave: 'sine', vol: 0.07, dur: 3, notes: `
      E5 . A5 . C6 . B5 .   A5 . . . C5 . . .   G5 . E5 . G5 . C6 .   B5 . . . G#5 . . .
      A5 . E5 . C5 . E5 .   F5 . D5 . A4 . D5 .   E5 . B4 . G#4 . B4 .   A4 . . . . . . .` },
    { wave: 'sine', vol: 0.06, dur: 8, notes: `
      A2 . . . . . . .   F2 . . . . . . .   C3 . . . . . . .   E2 . . . . . . .
      A2 . . . . . . .   D2 . . . . . . .   E2 . . . . . . .   A2 . . . . . . .` },
  ] },

  // fights
  battle: { bpm: 150, step: 0.5, tracks: [
    { wave: 'triangle', vol: 0.08, dur: 1.5, notes: `
      E5 . G5 . B5 . A5 G5   E5 . . . D5 E5 . .   F#5 . A5 . D6 . C6 B5   B5 . . . F#5 . D#5 .` },
    { wave: 'square', vol: 0.035, dur: 0.8, notes: `
      E2 E2 E3 E2 E2 E3 E2 E3   C2 C2 C3 C2 C2 C3 C2 C3   D2 D2 D3 D2 D2 D3 D2 D3   B1 B1 B2 B1 B1 B2 B1 B2` },
    { drum: true, vol: 0.5, notes: 'k . h . s . h k' },
  ] },
  duo: { bpm: 168, step: 0.5, tracks: [
    { wave: 'square', vol: 0.04, dur: 1.2, notes: `
      C5 . C5 E5 G5 . F#5 .   G5 . E5 . C5 . . .   A4 . C5 . D#5 . E5 .   G5 F5 E5 D5 C5 . . .` },
    { wave: 'triangle', vol: 0.1, dur: 1, notes: `
      C2 . G2 . C2 . G2 .   C2 . G2 . C2 . G2 .   F2 . C3 . F2 . C3 .   G2 . D3 . G2 . B2 .` },
    { drum: true, vol: 0.45, notes: 'k h s h k k s h' },
  ] },

  // the ending: the meadow tune again, slow, on a music box
  ending: { bpm: 72, step: 0.5, tracks: [
    { wave: 'sine', vol: 0.08, dur: 3, notes: `
      A4 . C5 . F5 . E5 C5   D5 . . F5 E5 D5 C5 .   D5 . Bb4 . F4 . G4 A4   G4 . . . C5 . . .
      A4 . C5 . F5 . G5 A5   G5 . E5 . C5 . E5 .    D5 C5 Bb4 D5 C5 Bb4 A4 G4   F4 . . . . . . .` },
    { wave: 'sine', vol: 0.05, dur: 8, notes: `
      F2 . . . . . . .   D2 . . . . . . .   Bb1 . . . . . . .   C2 . . . . . . .
      F2 . . . . . . .   A1 . . . . . . .   Bb1 . . . C2 . . .   F2 . . . . . . .` },
  ] },
};

// which song plays where
export const AREA_MUSIC = { meadow: 'meadow', pottsfield: 'pottsfield', indoor: 'pottsfield', night: 'night' };
