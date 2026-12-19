import React from 'react';
import { Composition } from 'remotion';
import timeline from './timeline.json';
import { RegexMasterclass } from './RegexMasterclass';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="RegexMasterclass"
      component={RegexMasterclass}
      durationInFrames={timeline.totalFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
