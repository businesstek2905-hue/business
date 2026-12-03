type WrittenPitch = { midi: number; spelling: string };

export function parseMelodyScore(score: string, pitches: Readonly<Record<string, WrittenPitch>>) {
  return Array.from(score.matchAll(/([a-zA-Z])([236T])?/g), ([, letter, duration]) => {
    const pitch = pitches[letter!.toLowerCase()];
    if (!pitch) throw new Error(`Bilinmeyen ezgi notası: ${letter}`);
    return {
      ...pitch,
      beats: duration === "T" ? 1 / 3 : duration === "6" ? 0.25 : duration === "3" ? 0.75 : duration === "2" ? 2 : letter === letter!.toUpperCase() ? 1 : 0.5,
    };
  });
}
