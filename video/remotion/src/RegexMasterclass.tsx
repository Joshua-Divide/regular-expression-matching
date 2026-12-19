import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import timeline from './timeline.json';
import { CinemaStage } from './components/CinemaStage';
import { Act01ProblemSimple, Act02AtomsAndGreedyFail } from './acts/Act01to02Foundations';
import { Act03SubtleExamples, Act04TrickyEdgeCases } from './acts/Act03to04ExamplesAndTraps';
import { Act03NaiveRecursionTree, Act04MemoDFS } from './acts/Act03to04TreesAndMemo';
import { Act05BottomUp2DDP, Act06Rolling1DDP } from './acts/Act05to06DP2DAnd1D';
import { Act07ThompsonNFA, Act08AllMethodsCompare } from './acts/Act07to08NFAAndCompare';

const ACT_COMPONENTS: Record<string, React.FC> = {
  act01: Act01ProblemSimple,
  act02: Act02AtomsAndGreedyFail,
  act03_examples: Act03SubtleExamples,
  act04_edgecases: Act04TrickyEdgeCases,
  act03: Act03NaiveRecursionTree,
  act04: Act04MemoDFS,
  act05: Act05BottomUp2DDP,
  act06: Act06Rolling1DDP,
  act07: Act07ThompsonNFA,
  act08: Act08AllMethodsCompare,
};

export const RegexMasterclass: React.FC = () => {
  const globalFrame = useCurrentFrame();

  return (
    <>
      {timeline.acts.map((act) => {
        const ActScene = ACT_COMPONENTS[act.id];
        return (
          <Sequence
            key={act.id}
            from={act.startFrame}
            durationInFrames={act.durationFrames}
            name={act.title}
          >
            <Audio src={staticFile(act.audioFile)} />
            <CinemaStage
              globalFrame={globalFrame}
              totalFrames={timeline.totalFrames}
              actDurationFrames={act.durationFrames}
              beats={act.beats}
            >
              <ActScene />
            </CinemaStage>
          </Sequence>
        );
      })}
    </>
  );
};
