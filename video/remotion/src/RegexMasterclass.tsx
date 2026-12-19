import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import timeline from './timeline.json';
import { CinemaStage, type BeatMeta } from './components/CinemaStage';
import { Act01ProblemSimple, Act02AtomsAndGreedyFail } from './acts/Act01to02Foundations';
import { Act03SubtleExamples, Act04TrickyEdgeCases } from './acts/Act03to04ExamplesAndTraps';
import { Act05ContrastingPrinciples, Act06MentalModel } from './acts/Act05to06DeepPrinciples';
import { Act07DeepMultiStar, Act08FalsePositives } from './acts/Act07to08MoreExamples';
import { Act09DPYieldBack, Act10DPPostEOFAndSuffix } from './acts/Act09to10ExtraDPExamples';
import { Act03NaiveRecursionTree, Act04MemoDFS } from './acts/Act03to04TreesAndMemo';
import { Act05BottomUp2DDP, Act06Rolling1DDP } from './acts/Act05to06DP2DAnd1D';
import { Act07ThompsonNFA, Act08AllMethodsCompare } from './acts/Act07to08NFAAndCompare';
import { Act16NFAEarlyExitReDoS, Act17InterviewPitfalls } from './acts/Act16to17NFAAndPitfalls';

const ACT_COMPONENTS: Record<string, React.ComponentType<{ beats: BeatMeta[] }>> = {
  act01: Act01ProblemSimple,
  act02: Act02AtomsAndGreedyFail,
  act03_examples: Act03SubtleExamples,
  act04_edgecases: Act04TrickyEdgeCases,
  act05_contrasts: Act05ContrastingPrinciples,
  act06_mental_model: Act06MentalModel,
  act07_deep_walkthroughs: Act07DeepMultiStar,
  act08_false_positives: Act08FalsePositives,
  act09_live_dp_example2: Act09DPYieldBack,
  act10_live_dp_example3: Act10DPPostEOFAndSuffix,
  act03: Act03NaiveRecursionTree,
  act04: Act04MemoDFS,
  act05: Act05BottomUp2DDP,
  act06: Act06Rolling1DDP,
  act07: Act07ThompsonNFA,
  act16_nfa_vs_dp_live: Act16NFAEarlyExitReDoS,
  act17_interview_pitfalls: Act17InterviewPitfalls,
  act08: Act08AllMethodsCompare,
};

export const RegexMasterclass: React.FC = () => {
  const globalFrame = useCurrentFrame();

  return (
    <>
      {timeline.acts.map((act) => {
        const ActScene = ACT_COMPONENTS[act.id];
        if (!ActScene) {
          throw new Error(`Missing Remotion scene component for act.id="${act.id}"`);
        }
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
              <ActScene beats={act.beats} />
            </CinemaStage>
          </Sequence>
        );
      })}
    </>
  );
};
