/** Per-session coverage; never shared across students, tracks, or exercises. */
export class QuestionSequence {
  private familyUses = new Map<string, number>();
  private structureUses = new Map<string, number>();
  private itemUses = new Map<string, number>();
  private lastFamily?: string;
  private root = 60;
  pick<T>(
    entries: readonly {
      item: T;
      id: string;
      family: string;
      structure: string;
      root: number;
    }[],
    previous?: string,
    random = Math.random,
  ): T {
    if (!entries.length) throw Error("Bu ses sınırlarında soru bulunamadı.");
    let pool = entries.filter((e) => e.id !== previous);
    if (!pool.length) pool = [...entries];
    const least = (
      values: typeof pool,
      uses: Map<string, number>,
      key: (e: (typeof pool)[number]) => string,
    ) => {
      const min = Math.min(...values.map((e) => uses.get(key(e)) ?? 0));
      return values.filter((e) => (uses.get(key(e)) ?? 0) === min);
    };
    pool = least(pool, this.familyUses, (e) => e.family);
    if (pool.some((e) => e.family !== this.lastFamily))
      pool = pool.filter((e) => e.family !== this.lastFamily);
    const families = [...new Set(pool.map((e) => e.family))];
    const family =
      families[
        Math.min(families.length - 1, Math.floor(random() * families.length))
      ]!;
    pool = least(
      pool.filter((e) => e.family === family),
      this.structureUses,
      (e) => e.structure,
    );
    const structures = [...new Set(pool.map((e) => e.structure))];
    const structure =
      structures[
        Math.min(
          structures.length - 1,
          Math.floor(random() * structures.length),
        )
      ]!;
    pool = least(
      pool.filter((e) => e.structure === structure),
      this.itemUses,
      (e) => e.id,
    );
    // Prefer nearby transpositions among equally practised questions. Coverage
    // takes priority, so end-of-cycle jumps remain possible, within track limits.
    const distance = Math.min(...pool.map((e) => Math.abs(e.root - this.root)));
    pool = pool.filter(
      (e) =>
        Math.abs(e.root - this.root) <= distance + (this.itemUses.size ? 2 : 0),
    );
    const chosen =
      pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))]!;
    for (const [map, key] of [
      [this.familyUses, chosen.family],
      [this.structureUses, chosen.structure],
      [this.itemUses, chosen.id],
    ] as const)
      map.set(key, (map.get(key) ?? 0) + 1);
    this.root = chosen.root;
    this.lastFamily = chosen.family;
    return chosen.item;
  }
}
