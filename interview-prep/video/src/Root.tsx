import React from 'react';
import {Composition, continueRender, delayRender} from 'remotion';
import {loadFont as loadSans} from '@remotion/google-fonts/Inter';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';
import {QuestionSlide, TopicCard, Question, TopicMeta, Stage} from './QuestionSlide';
import {W, H, FPS} from './theme';

// Only the weights/subsets actually used — the default loads ~120 font files per still.
const sans = loadSans('normal', {
  weights: ['400', '500', '600', '700', '800'],
  subsets: ['latin'],
  ignoreTooManyRequestsWarning: true,
});
const mono = loadMono('normal', {
  weights: ['400', '500'],
  subsets: ['latin'],
  ignoreTooManyRequestsWarning: true,
});

/** Both font families are exposed as CSS vars so every component reads the same stack. */
const Fonts: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [handle] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => {
    Promise.all([sans.waitUntilDone(), mono.waitUntilDone()])
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
  }, [handle]);

  return (
    <div
      style={
        {
          '--sans': `${sans.fontFamily}, "Ubuntu Sans", system-ui, sans-serif`,
          '--mono': `${mono.fontFamily}, "Ubuntu Sans Mono", "DejaVu Sans Mono", monospace`,
          width: '100%',
          height: '100%',
        } as React.CSSProperties
      }
    >
      {children}
    </div>
  );
};

const SAMPLE: Question = {
  n: 1,
  id: 'sample',
  tag: 'Event loop',
  question: 'Walk me through the event loop. What is the difference between a macrotask and a microtask?',
  headline: 'One call stack, two queues: microtasks drain completely before the next macrotask runs.',
  points: [
    {point: 'The call stack runs synchronous code to completion.', say: ''},
    {point: 'Macrotasks: setTimeout, setInterval, I/O callbacks.', say: ''},
    {point: 'Microtasks: promise callbacks, queueMicrotask.', say: ''},
  ],
  code: {lang: 'js', content: "Promise.resolve().then(() => console.log('3'));", say: ''},
  tradeoff: {point: 'await resumes as a microtask, so awaiting in a loop yields less than you think.', say: ''},
};

const SAMPLE_TOPIC: TopicMeta = {slug: 'javascript', title: 'JavaScript', accent: '#F7DF1E'};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Slide"
      component={(props: {q: Question; topic: TopicMeta; total: number; stage: Stage}) => (
        <Fonts>
          <QuestionSlide {...props} />
        </Fonts>
      )}
      width={W}
      height={H}
      fps={FPS}
      durationInFrames={1}
      defaultProps={{
        q: SAMPLE,
        topic: SAMPLE_TOPIC,
        total: 20,
        stage: {kind: 'point', index: 1} as Stage,
      }}
    />
    <Composition
      id="TopicCard"
      component={(props: {topic: TopicMeta; count: number; minutes: number}) => (
        <Fonts>
          <TopicCard {...props} />
        </Fonts>
      )}
      width={W}
      height={H}
      fps={FPS}
      durationInFrames={1}
      defaultProps={{topic: SAMPLE_TOPIC, count: 20, minutes: 41}}
    />
  </>
);
