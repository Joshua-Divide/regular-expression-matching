import React from 'react';
import { Audio, Series, staticFile } from 'remotion';
import timelineData from './timeline.json';
import { ChapterRecord } from './theme';
import { FrameShell } from './components/FrameShell';
import {
  Chapter01SimpleCases,
  Chapter02AtomicTokens,
  Chapter03EdgeCases1,
  Chapter04EdgeCases2,
} from './scenes/Ch01to04Foundations';
import {
  Chapter05NaiveRecursion,
  Chapter06TopDownMemo,
  Chapter07DP2D,
} from './scenes/Ch05to07MethodsA';
import {
  Chapter08DP1D,
  Chapter09ThompsonNFA,
  Chapter10Summary,
} from './scenes/Ch08to10MethodsB';

const CHAPTERS = timelineData.chapters as ChapterRecord[];

function renderChapterBody(chapter: ChapterRecord): React.ReactNode {
  switch (chapter.id) {
    case 'simple_cases':        return <Chapter01SimpleCases chapter={chapter} />;
    case 'atomic_tokens':       return <Chapter02AtomicTokens chapter={chapter} />;
    case 'edge_cases_1':        return <Chapter03EdgeCases1 chapter={chapter} />;
    case 'edge_cases_2':        return <Chapter04EdgeCases2 chapter={chapter} />;
    case 'naive_recursion':     return <Chapter05NaiveRecursion chapter={chapter} />;
    case 'top_down_memo':       return <Chapter06TopDownMemo chapter={chapter} />;
    case 'dp_2d':               return <Chapter07DP2D chapter={chapter} />;
    case 'dp_1d':               return <Chapter08DP1D chapter={chapter} />;
    case 'thompson_nfa':        return <Chapter09ThompsonNFA chapter={chapter} />;
    case 'all_methods_summary': return <Chapter10Summary chapter={chapter} />;
    default:                    return <Chapter01SimpleCases chapter={chapter} />;
  }
}

export const RegexMasterclass: React.FC = () => {
  return (
    <Series>
      {CHAPTERS.map((ch) => (
        <Series.Sequence key={ch.num} durationInFrames={ch.durationFrames}>
          <Audio src={staticFile(ch.audioFile)} />
          <FrameShell chapter={ch} allChapters={CHAPTERS}>
            {renderChapterBody(ch)}
          </FrameShell>
        </Series.Sequence>
      ))}
    </Series>
  );
};
