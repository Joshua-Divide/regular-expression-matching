import React from 'react';
import { Composition } from 'remotion';
import timelineData from './timeline.json';
import { RegexMasterclass } from './RegexMasterclass';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="RegexMasterclass"
        component={RegexMasterclass}
        durationInFrames={timelineData.totalFrames}
        fps={timelineData.fps}
        width={timelineData.width}
        height={timelineData.height}
      />
    </>
  );
};
