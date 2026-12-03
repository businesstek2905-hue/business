import { aksakCells } from "./aksakRhythms";
import { rhythmCells } from "./levelOneRhythms";
import { compoundCells } from "./sixEightRhythms";
import type { BasicRhythm } from "./basicRhythms";
import { levelTwoCells } from "./levelTwoRhythms";
import { rhythmGlyphs } from "../components/rhythmGlyphs";
// Use the same Bravura outlines and spacing as the checked 2/4 scores.
export function engraveRhythm(
  rhythm: BasicRhythm,
  availableWidth = Infinity,
  maxHeight = Infinity,
) {
  const aksak = rhythm.meter === 5 || rhythm.meter === 7 || rhythm.meter === 9;
  const compact = Number.isFinite(availableWidth);
  const cellValues: Readonly<Record<string, readonly number[]>> =
    rhythm.meter === 6
      ? compoundCells
      : aksak
        ? aksakCells
        : rhythm.bars
        ? rhythmCells
        : levelTwoCells;
  const written = (value: number) =>
    Math.abs(value) * (rhythm.meter === 6 ? 1.5 : 1);
  const dotted = (value: number) =>
    Math.abs(value - 0.75) < 0.001 || Math.abs(value - 1.5) < 0.001;
  const glyph = (
    name: keyof typeof rhythmGlyphs,
    x: number,
    y: number,
    scale = 0.048,
  ) =>
    `<path d="${rhythmGlyphs[name]}" transform="translate(${x},${y}) scale(${scale},-${scale})"/>`;
  const line = (x1: number, y1: number, x2: number, y2: number, w = 1.5) =>
    `<path d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke="#15243B" stroke-width="${w}"/>`;
  const rect = (x: number, y: number, w: number, h: number) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  function layout(cell: string) {
    const ds = cellValues[cell]!;
    const positions = [18];
    for (let i = 1; i < ds.length; i++)
      positions.push(
        positions[i - 1]! +
          (ds[i - 1]! < 0 || ds[i]! < 0 || dotted(written(ds[i - 1]!))
            ? compact
              ? 34
              : 48
            : compact
              ? 23
              : 30),
      );
    const last = ds.at(-1)!;
    const tail =
      last < 0 ||
      dotted(written(last)) ||
      (ds.filter((d) => d > 0).length === 1 && written(last) < 1)
        ? compact
          ? 30
          : 38
        : compact
          ? 22
          : 27;
    return {
      width: Math.max(compact ? 55 : 90, positions.at(-1)! + tail),
      positions,
    };
  }
  const bars = rhythm.cells ?? rhythm.bars!;
  const measureWidths = bars.map(
    (bar) =>
      (compact ? 12 : 24) + bar.reduce((sum, c) => sum + layout(c).width, 0),
  );
  const header = compact ? 88 : 104;
  const continuationHeader = 26;
  const fullWidth = header + measureWidths.reduce((sum, w) => sum + w, 0);
  let split = bars.length;
  if (fullWidth > availableWidth && bars.length > 2) {
    let best = Infinity;
    for (let i = 1; i < bars.length; i++) {
      const widest = Math.max(
        header + measureWidths.slice(0, i).reduce((sum, w) => sum + w, 0),
        continuationHeader + measureWidths.slice(i).reduce((sum, w) => sum + w, 0),
      );
      if (widest < best) {
        best = widest;
        split = i;
      }
    }
  }
  const rows =
    split === bars.length ? [bars] : [bars.slice(0, split), bars.slice(split)];
  const widths = rows.map(
    (row, i) =>
      (i === 0 ? header : continuationHeader) +
      measureWidths
        .slice(i ? split : 0, (i ? split : 0) + row.length)
        .reduce((sum, w) => sum + w, 0),
  );
  const width = Math.max(...widths),
    height = rows.length * 128;
  const eighthMeter = aksak || rhythm.meter === 6;
  const meter = `${rhythm.meter ?? 2}/${eighthMeter ? 8 : 4}`;
  const parts = [
    `<svg data-meter="${meter}" xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="white"/>`,
  ];
  const heads: { x: number; row: number }[] = [];
  const ties = rhythm.tied ?? [];
  for (const [row, rowBars] of rows.entries()) {
    const lineWidth = widths[row]!;
    parts.push(
      `<g data-staff-row="${row + 1}" transform="translate(0,${row * 128 - 7})" fill="#15243B">`,
    );
    for (const y of [54, 66, 78, 90, 102])
      parts.push(line(8, y, lineWidth - 8, y, 0.95));
    parts.push(line(8, 54, 8, 102));
    if (row === 0) {
      parts.push(
        glyph("clef", 15, 90),
        aksak ? `<text x="69" y="75" text-anchor="middle" font-family="serif" font-size="25" font-weight="bold">${rhythm.meter}</text>` : glyph(
          rhythm.meter === 6
            ? "six"
            : rhythm.meter === 3
              ? "timeThree"
              : rhythm.meter === 4
                ? "four"
                : "two",
          60,
          66,
        ),
        aksak
          ? `<text x="69" y="99" text-anchor="middle" font-family="serif" font-size="25" font-weight="bold">8</text>`
          : glyph(eighthMeter ? "eight" : "four", 60, 90),
      );
    }
    let x = (row === 0 ? header : continuationHeader) - 10;
    for (const bar of rowBars) {
      for (const cell of bar) {
        const ds = cellValues[cell]!,
          l = layout(cell),
          positions = l.positions.map((p) => p + x),
          sounded = ds.map((d, i) => (d > 0 ? i : -1)).filter((i) => i >= 0),
          beam =
            sounded.length > 1 &&
            ds.filter((d) => d > 0).every((d) => written(d) < 1),
          triplet = aksak
            ? cell === "T"
            : rhythm.meter !== 6 && (cell === "T" || cell === "V");
        ds.forEach((d, j) => {
          const a = written(d),
            nx = positions[j]!;
          heads.push({ x: nx, row });
          const isDotted = dotted(a);
          if (d < 0) {
            const name = a >= 0.99 ? "qr" : a >= 0.49 || triplet ? "er" : "sr";
            parts.push(glyph(name, nx, name === "sr" ? 66 : 78, 0.043));
            if (isDotted) parts.push(`<circle cx="${nx + 15}" cy="74" r="2"/>`);
          } else {
            parts.push(
              glyph(a === 2 ? "half" : "head", nx, 90),
              line(nx + 13.5, 89, nx + 13.5, 48, 1.45),
            );
            if (isDotted) parts.push(`<circle cx="${nx + 20}" cy="84" r="2"/>`);
            if (!beam && a < 1)
              parts.push(
                glyph(a < 0.49 && !triplet ? "sf" : "ef", nx + 12.9, 48),
              );
          }
        });
        if (beam) {
          const first = positions[sounded[0]!]! + 13.5,
            last = positions[sounded.at(-1)!]! + 13.5;
          parts.push(rect(first, 46, last - first, 4.5));
          const six = sounded.filter(
            (j) => Math.abs(written(ds[j]!) - 0.25) < 0.001,
          );
          for (const j of six) {
            const sx = positions[j]! + 13.5;
            if (six.includes(j + 1))
              parts.push(rect(sx, 53, positions[j + 1]! - positions[j]!, 4));
            else if (!six.includes(j - 1))
              parts.push(rect(j === sounded.at(-1) ? sx - 11 : sx, 53, 11, 4));
          }
        }
        if (triplet) {
          const center = (positions[0]! + positions.at(-1)!) / 2 + 7;
          parts.push(glyph("three", center - 5, 30, 0.034));
          if (cell === "V")
            parts.push(
              line(positions[0]!, 35, positions[0]!, 29, 1),
              line(positions[0]!, 29, center - 9, 29, 1),
              line(center + 9, 29, positions.at(-1)! + 14, 29, 1),
              line(positions.at(-1)! + 14, 29, positions.at(-1)! + 14, 35, 1),
            );
        }
        x += l.width;
      }
      x += compact ? 12 : 24;
      parts.push(line(x - 6, 54, x - 6, 102));
    }
    if (row === rows.length - 1)
      parts.push(line(lineWidth - 8, 54, lineWidth - 8, 102, 3.5));
    parts.push("</g>");
  }
  for (const i of ties) {
    const l = heads[i - 1]!,
      r = heads[i]!;
    const arc = (left: number, right: number, row: number) => {
      const span = right - left,
        depth = Math.min(16, 7 + span * 0.07);
      return `<path data-tie="${i}" fill="#15243B" transform="translate(0,${row * 128 - 7})" d="M${left} 98 C${left + span * 0.25} ${98 + depth},${right - span * 0.25} ${98 + depth},${right} 98 C${right - span * 0.25} ${101 + depth},${left + span * 0.25} ${101 + depth},${left} 98Z"/>`;
    };
    if (l.row === r.row) parts.push(arc(l.x + 7, r.x + 7, l.row));
    else
      parts.push(
        arc(l.x + 7, widths[l.row]! - 9, l.row),
        arc(r.x - 19, r.x + 7, r.row),
      );
  }
  parts.push("</svg>");
  const scale = Math.min(1, availableWidth / width, maxHeight / height);
  return {
    xml: parts.join(""),
    width,
    height,
    displayWidth: width * scale,
    displayHeight: height * scale,
    rowCount: rows.length,
  };
}
