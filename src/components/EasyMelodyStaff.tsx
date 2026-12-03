import React from "react";
import { View } from "react-native";
import Svg, { Circle, G, Line, Path, Text as SvgText } from "react-native-svg";
import { staffPosition } from "../analysis/staff";
import { rhythmGlyphs } from "./rhythmGlyphs";

const ink = "#15243B";
const staffLines = [75, 90, 105, 120, 135];

export function EasyMelodyStaff({ notes, active = -1, wrap = false, meter = 4, denominator = 4, measuresPerRow, finalBar = true }: {
  notes: readonly { midi: number; beats: number; spelling?: string }[];
  active?: number;
  wrap?: boolean;
  meter?: number;
  denominator?: number;
  measuresPerRow?: number;
  finalBar?: boolean;
}) {
  const measureBeats = meter * 4 / denominator;
  if (wrap || measuresPerRow) {
    let beats = 0;
    const rows: { start: number; notes: (typeof notes)[number][] }[] = [];
    notes.forEach((note, index) => {
      if (rows.length === 0 || Math.abs(beats / (measureBeats * (measuresPerRow ?? 4)) - Math.round(beats / (measureBeats * (measuresPerRow ?? 4)))) < 1e-7) rows.push({ start: index, notes: [] });
      rows.at(-1)!.notes.push(note);
      beats += note.beats;
    });
    return (
      <View style={{ width: "100%" }}>
        {rows.map((row, rowIndex) => (
          <EasyMelodyStaff key={row.start} notes={row.notes} meter={meter} denominator={denominator} finalBar={finalBar && rowIndex === rows.length - 1} active={active - row.start} />
        ))}
      </View>
    );
  }
  let beat = 0;
  let x = 104;
  const measureAccidentals = new Map<number, number>();
  const laidOut = notes.map((note, index) => {
    const startsMeasure = Math.abs(beat / measureBeats - Math.round(beat / measureBeats)) < 1e-7;
    if (startsMeasure) measureAccidentals.clear();
    const position = staffPosition(note.midi, note.spelling);
    const previousAccidental = measureAccidentals.get(position.y) ?? 0;
    const displayedAccidental = previousAccidental !== position.accidental
      ? position.accidental
      : undefined;
    measureAccidentals.set(position.y, position.accidental);
    const barX = x - 19;
    if (displayedAccidental !== undefined) x += 20;
    const item = { ...note, ...position, displayedAccidental, barX, beat, x, index };
    beat += note.beats;
    x += note.beats < 1 ? 25 : 34;
    if (Math.abs(beat / measureBeats - Math.round(beat / measureBeats)) < 1e-7 && index < notes.length - 1) x += 22;
    return item;
  });
  const right = x - 7;
  const beatGroups = denominator !== 8 ? Array(meter).fill(1) as number[] : meter === 5 ? [1,1.5] : meter === 7 ? [1,1,1.5] : meter === 9 ? [1,1,1,1.5] : [1.5,1.5];
  function beamGroupAt(beat: number) {
    const bar = Math.floor((beat + 1e-7) / measureBeats);
    const within = beat - bar * measureBeats;
    let end = 0;
    const group = beatGroups.findIndex(length => { end += length; return within < end - 1e-7; });
    return bar * beatGroups.length + Math.max(0,group);
  }
  const groups = new Map<number, typeof laidOut>();
  let tripletStart = -1;
  let tripletCount = 0;
  for (const note of laidOut) {
    if (note.beats < 1) {
      const triplet = Math.abs(note.beats - 1 / 3) < 1e-7;
      if (triplet && tripletCount === 0) tripletStart = note.index;
      const key = triplet ? -tripletStart - 1 : beamGroupAt(note.beat);
      tripletCount = triplet ? (tripletCount + 1) % 3 : 0;
      const group = groups.get(key) ?? [];
      group.push(note);
      groups.set(key, group);
    }
  }
  const beamByNote = new Map<number, { x: number; y: number; up: boolean }>();
  const beamLines = [...groups.values()].flatMap((group) => {
    if (group.length < 2) return [];
    const up = group.reduce((sum, note) => sum + note.y, 0) / group.length >= 105;
    const first = group[0]!;
    const last = group.at(-1)!;
    const x1 = first.x + (up ? 8 : -8);
    const x2 = last.x + (up ? 8 : -8);
    const y = (up ? Math.min(...group.map((n) => n.y)) : Math.max(...group.map((n) => n.y))) + (up ? -45 : 45);
    for (const note of group) beamByNote.set(note.index, { x: note.x + (up ? 8 : -8), y, up });
    const secondary = group.filter((note) => note.beats === 0.25);
    const secondaryY = y + (up ? 9 : -9);
    const offset = up ? 8 : -8;
    const secondaryRuns: (typeof group)[] = [];
    for (const note of secondary) {
      const previousRun = secondaryRuns.at(-1);
      if (previousRun?.at(-1)?.index === note.index - 1) previousRun.push(note);
      else secondaryRuns.push([note]);
    }
    return [

      ...(group.every((note) => Math.abs(note.beats - 1 / 3) < 1e-7) ? [
        <SvgText key={`${first.index}-triplet`} x={(x1 + x2) / 2} y={up ? y - 9 : y + 21} textAnchor="middle" fontSize={16} fontFamily="serif" fontStyle="italic">3</SvgText>,
      ] : []),
      <Line key={first.index} x1={x1} x2={x2} y1={y} y2={y} stroke={ink} strokeWidth={5} />,
      ...secondaryRuns.map((run) => {
        const start = run[0]!;
        const end = run.at(-1)!;
        const x1 = start.x + offset;
        const x2 = run.length > 1 ? end.x + offset : x1 + (start === last ? -10 : 10);
        return <Line key={`${start.index}-secondary`} x1={x1} x2={x2} y1={secondaryY} y2={secondaryY} stroke={ink} strokeWidth={5} />;
      }),
    ];
  });
  // Leave room for triplet numbers above or below a beamed group.
  let notationTop = 30;
  let notationBottom = 193;
  for (const note of laidOut) {
    const beam = beamByNote.get(note.index);
    if (beam && Math.abs(note.beats - 1 / 3) < 1e-7) {
      if (beam.up) notationTop = Math.min(notationTop, beam.y - 29);
      else notationBottom = Math.max(notationBottom, beam.y + 27);
    }
  }
  const glyph = (name: keyof typeof rhythmGlyphs, x: number, y: number, scale = 0.06) => (
    <Path d={rhythmGlyphs[name]} transform={`translate(${x} ${y}) scale(${scale} ${-scale})`} />
  );
  return (
    <Svg width="100%" height={138} viewBox={`0 ${notationTop} ${right + 8} ${notationBottom - notationTop}`} accessibilityLabel={`Sol anahtarlı ${meter}/${denominator} ezgi dizeği`}>
      <G fill={ink}>
        {staffLines.map((y) => <Line key={y} x1={8} x2={right} y1={y} y2={y} stroke={ink} />)}
        {glyph("clef", 15, 120)}
        {glyph(meter === 9 ? "nine" : meter === 7 ? "seven" : meter === 5 ? "five" : meter === 6 ? "six" : meter === 2 ? "two" : meter === 3 ? "timeThree" : "four", 61, 90)}
        {glyph(denominator === 8 ? "eight" : "four", 61, 120)}
        {laidOut.filter((note) => note.beat > 0 && Math.abs(note.beat / measureBeats - Math.round(note.beat / measureBeats)) < 1e-7).map((note) => <Line key={note.beat} x1={note.barX} x2={note.barX} y1={75} y2={135} stroke={ink} strokeWidth={1.6} />)}
        <Line x1={finalBar ? right - 6 : right - 2} x2={finalBar ? right - 6 : right - 2} y1={75} y2={135} stroke={ink} strokeWidth={1.4} />
        {finalBar && <Line x1={right - 2} x2={right - 2} y1={75} y2={135} stroke={ink} strokeWidth={4} />}
        {beamLines}
        {laidOut.map((note) => {
          const fill = note.index === active ? "#426fe5" : ink;
          const beam = beamByNote.get(note.index);
          const up = beam?.up ?? note.stemUp;
          const stemX = beam?.x ?? note.x + (up ? 8 : -8);
          return (
            <G key={note.index} fill={fill}>
              {note.ledgers.map((y) => <Line key={y} x1={note.x - 13} x2={note.x + 13} y1={y} y2={y} stroke={ink} />)}
              {note.displayedAccidental !== undefined && (
                <G transform={`translate(${note.x - 27} ${note.y})`}>
                  {note.displayedAccidental < 0 ? (
                    <Path d="M1 -22 L1 8 C5 4 12 0 11 -5 C10 -11 5 -8 2 -5 L2 -22 Z M2 -3 C8 -9 10 -3 2 5 Z" fillRule="evenodd" />
                  ) : note.displayedAccidental === 0 ? (
                    <Path d="M2 -17 L2 7 L10 3 L10 17 L12 17 L12 -7 L4 -3 L4 -17 Z M4 1 L10 -2 L10 0 L4 3 Z" fillRule="evenodd" />
                  ) : (
                    <G>
                      <Line x1={3} y1={-17} x2={3} y2={14} stroke={fill} strokeWidth={1.5} />
                      <Line x1={9} y1={-20} x2={9} y2={11} stroke={fill} strokeWidth={1.5} />
                      <Path d="M0 -8 L12 -12 L12 -7 L0 -3 Z M0 2 L12 -2 L12 3 L0 7 Z" />
                    </G>
                  )}
                </G>
              )}
              {glyph(note.beats >= 2 ? "half" : "head", note.x - 9, note.y)}
              {(note.beats === 0.75 || note.beats === 1.5 || note.beats === 3) && <Circle cx={note.x + 15} cy={note.y - 4} r={2.2} />}
              {!beam && note.beats < 1 && (
                <G transform={`translate(${stemX} ${note.y + (up ? -43 : 43)}) scale(1 ${up ? 1 : -1})`}>
                  <Path d="M0 0 C1 9 19 13 12 28 C14 15 3 17 0 10 Z" />
                  {note.beats === 0.25 && <Path d="M0 0 C1 9 19 13 12 28 C14 15 3 17 0 10 Z" transform="translate(0 8)" />}
                </G>
              )}
              {note.beats < 4 && <Line x1={stemX} x2={stemX} y1={note.y} y2={beam?.y ?? note.y + (up ? -43 : 43)} stroke={fill} strokeWidth={1.5} />}
            </G>
          );
        })}
      </G>
    </Svg>
  );
}
