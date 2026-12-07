import React from 'react';
import { Composition, Still } from 'remotion';
import { MainFilm } from './MainFilm';
import { TeaserFilm } from './TeaserFilm';
import { LinkedInThumbnail } from './LinkedInThumbnail';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MainFilm"
        component={MainFilm}
        durationInFrames={2550}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="TeaserFilm"
        component={TeaserFilm}
        durationInFrames={1080}
        fps={30}
        width={1920}
        height={1080}
      />
      <Still
        id="LinkedInThumbnail"
        component={LinkedInThumbnail}
        width={1920}
        height={1080}
      />
    </>
  );
};
