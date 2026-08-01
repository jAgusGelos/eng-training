import React from 'react';
import {AbsoluteFill} from 'remotion';
import {theme, fitSize} from './theme';
import {CodeBlock} from './highlight';

export type Point = {point: string; say: string};
export type Question = {
  n: number;
  id: string;
  tag: string;
  question: string;
  intuition?: {line: string; say: string};
  headline: string;
  points: Point[];
  code?: {lang: string; content: string; say: string};
  tradeoff?: {point: string; say: string};
};
export type TopicMeta = {slug: string; title: string; accent: string};
/** Which narration beat is currently being spoken. */
export type Stage = {
  kind: 'question' | 'intuition' | 'headline' | 'point' | 'code' | 'tradeoff';
  index: number;
};

const Shell: React.FC<{accent: string; children: React.ReactNode}> = ({accent, children}) => (
  <AbsoluteFill
    style={{
      backgroundColor: theme.bg,
      fontFamily: 'var(--sans)',
      color: theme.text,
      overflow: 'hidden',
    }}
  >
    {/* accent glow */}
    <div
      style={{
        position: 'absolute',
        top: -520,
        left: -300,
        width: 1500,
        height: 1000,
        background: `radial-gradient(closest-side, ${accent}22, transparent 70%)`,
      }}
    />
    <div
      style={{
        position: 'absolute',
        bottom: -600,
        right: -400,
        width: 1400,
        height: 1000,
        background: `radial-gradient(closest-side, ${accent}14, transparent 70%)`,
      }}
    />
    {children}
  </AbsoluteFill>
);

const Chip: React.FC<{accent: string; topic: string}> = ({accent, topic}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
    <div style={{width: 12, height: 12, borderRadius: 3, background: accent}} />
    <span
      style={{
        fontSize: 22,
        fontWeight: 700,
        letterSpacing: '0.16em',
        textTransform: 'uppercase',
        color: accent,
      }}
    >
      {topic}
    </span>
  </div>
);

/** Full-bleed cover shown while the question itself is being read. */
const Cover: React.FC<{q: Question; topic: TopicMeta; total: number}> = ({q, topic, total}) => (
  <Shell accent={topic.accent}>
    <AbsoluteFill style={{padding: '86px 120px', display: 'flex', flexDirection: 'column'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <Chip accent={topic.accent} topic={topic.title} />
        <span style={{fontSize: 22, color: theme.textDim, letterSpacing: '0.1em'}}>
          {String(q.n).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
      </div>

      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div
          style={{
            fontSize: 26,
            fontWeight: 600,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: theme.textDim,
            marginBottom: 34,
          }}
        >
          {q.tag}
        </div>
        <h1
          style={{
            margin: 0,
            fontSize: fitSize(q.question.length, 76, 48, 26),
            lineHeight: 1.16,
            fontWeight: 700,
            letterSpacing: '-0.025em',
            maxWidth: 1500,
          }}
        >
          {q.question}
        </h1>
        <div style={{height: 6, width: 150, background: topic.accent, marginTop: 46, borderRadius: 3}} />
      </div>
    </AbsoluteFill>
  </Shell>
);

/** Shown while the plain-language explanation is being narrated. */
const Idea: React.FC<{q: Question; topic: TopicMeta; total: number}> = ({q, topic, total}) => (
  <Shell accent={topic.accent}>
    <AbsoluteFill style={{padding: '86px 120px', display: 'flex', flexDirection: 'column'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <Chip accent={topic.accent} topic={topic.title} />
        <span style={{fontSize: 22, color: theme.textDim, letterSpacing: '0.1em'}}>
          {String(q.n).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
      </div>

      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div
          style={{
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
            color: topic.accent,
            marginBottom: 36,
          }}
        >
          The idea
        </div>
        <div
          style={{
            fontSize: fitSize(q.intuition?.line.length ?? 0, 62, 40, 30),
            lineHeight: 1.3,
            fontWeight: 600,
            letterSpacing: '-0.015em',
            maxWidth: 1450,
            color: theme.text,
          }}
        >
          {q.intuition?.line}
        </div>
      </div>

      <div style={{fontSize: 21, color: theme.textDim}}>{q.tag}</div>
    </AbsoluteFill>
  </Shell>
);

const Bullet: React.FC<{
  text: string;
  accent: string;
  state: 'past' | 'active' | 'future';
  fontSize: number;
}> = ({text, accent, state, fontSize}) => (
  <div
    style={{
      display: 'flex',
      gap: 20,
      alignItems: 'flex-start',
      opacity: state === 'future' ? 0 : state === 'past' ? 0.5 : 1,
      background:
        state === 'active' ? `linear-gradient(90deg, ${accent}1A, transparent 85%)` : 'transparent',
      borderRadius: 10,
      padding: '10px 16px 10px 12px',
      margin: '0 -16px 0 -12px',
    }}
  >
    <span
      style={{
        color: accent,
        fontSize: fontSize * 0.95,
        lineHeight: 1.45,
        fontWeight: 700,
        flexShrink: 0,
      }}
    >
      ▸
    </span>
    <span style={{fontSize, lineHeight: 1.45, color: state === 'active' ? theme.text : theme.textSoft}}>
      {text}
    </span>
  </div>
);

const Notes: React.FC<{q: Question; topic: TopicMeta; total: number; stage: Stage}> = ({
  q,
  topic,
  total,
  stage,
}) => {
  const hasCode = Boolean(q.code);
  const revealed =
    stage.kind === 'headline' ? 0 : stage.kind === 'point' ? stage.index + 1 : q.points.length;
  const showTradeoff = stage.kind === 'tradeoff';
  const codeActive = stage.kind === 'code';

  // Density-aware sizing: some questions carry six long bullets.
  const copy = q.points.reduce((a, p) => a + p.point.length, 0);
  const bulletSize = hasCode ? fitSize(copy, 27, 20, 60) : fitSize(copy, 31, 23, 55);

  // Wide snippets get a wider column instead of an unreadably small font.
  const longestCodeLine = q.code
    ? Math.max(...q.code.content.split('\n').map((l) => l.length))
    : 0;
  const textColumn = longestCodeLine > 78 ? '0 0 44%' : longestCodeLine > 62 ? '0 0 50%' : '0 0 56%';
  const codeWidth = longestCodeLine > 78 ? 950 : longestCodeLine > 62 ? 820 : 690;

  return (
    <Shell accent={topic.accent}>
      <AbsoluteFill style={{padding: '54px 72px 46px', display: 'flex', flexDirection: 'column'}}>
        {/* header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: 18,
            borderBottom: `1px solid ${theme.border}`,
          }}
        >
          <Chip accent={topic.accent} topic={topic.title} />
          <span style={{fontSize: 20, color: theme.textDim, letterSpacing: '0.14em'}}>
            {q.tag.toUpperCase()} · {String(q.n).padStart(2, '0')}/{String(total).padStart(2, '0')}
          </span>
        </div>

        {/* question */}
        <h2
          style={{
            margin: '24px 0 20px',
            fontSize: fitSize(q.question.length, 36, 27, 36),
            lineHeight: 1.25,
            fontWeight: 600,
            letterSpacing: '-0.015em',
            color: theme.text,
          }}
        >
          {q.question}
        </h2>

        {/* headline answer */}
        <div
          style={{
            borderLeft: `4px solid ${topic.accent}`,
            paddingLeft: 22,
            marginBottom: 26,
            fontSize: fitSize(q.headline.length, 29, 22, 44),
            lineHeight: 1.35,
            fontWeight: 600,
            color: topic.accent,
          }}
        >
          {q.headline}
        </div>

        {/* body */}
        <div style={{flex: 1, display: 'flex', gap: 44, minHeight: 0}}>
          <div
            style={{
              flex: hasCode ? textColumn : '1',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            {q.points.map((p, i) => (
              <Bullet
                key={i}
                text={p.point}
                accent={topic.accent}
                fontSize={bulletSize}
                state={
                  stage.kind === 'point' && stage.index === i
                    ? 'active'
                    : i < revealed
                      ? 'past'
                      : 'future'
                }
              />
            ))}
          </div>

          {hasCode && (
            <div
              style={{
                flex: 1,
                minWidth: 0,
                background: theme.bgPanel,
                border: `1px solid ${codeActive ? topic.accent + '66' : theme.border}`,
                borderRadius: 14,
                padding: '20px 22px',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                boxShadow: codeActive ? `0 0 0 1px ${topic.accent}22, 0 20px 60px #0006` : 'none',
              }}
            >
              <div
                style={{
                  fontSize: 15,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  color: codeActive ? topic.accent : theme.textDim,
                  marginBottom: 14,
                  fontWeight: 700,
                }}
              >
                {q.code!.lang}
              </div>
              <CodeBlock
                code={q.code!.content}
                lang={q.code!.lang}
                dim={!codeActive}
                fontSize={(() => {
                  // Panel content width: 1920 - 144 (page padding) - 44 (gap)
                  // = 1776; right column is the 44% remainder, minus 44px padding.
                  const AVAIL_W = codeWidth;
                  const AVAIL_H = 600;
                  const lines = q.code!.content.split('\n');
                  const longest = Math.max(...lines.map((l) => l.length));
                  const gutter = String(lines.length).length;
                  // Each glyph is ~0.6em wide in JetBrains Mono; the gutter and its
                  // gap consume (gutter + 0.9) more ems on every line.
                  const emsPerLine = 0.6 * (longest + gutter) + 0.9;
                  const byWidth = AVAIL_W / emsPerLine;
                  const byHeight = AVAIL_H / (lines.length * 1.52);
                  return Math.max(12, Math.min(21, Math.floor(Math.min(byWidth, byHeight))));
                })()}
              />
            </div>
          )}
        </div>

        {/* trade-off band */}
        {q.tradeoff && (
          <div
            style={{
              marginTop: 22,
              opacity: showTradeoff ? 1 : 0,
              background: `linear-gradient(90deg, ${topic.accent}22, ${topic.accent}08)`,
              border: `1px solid ${topic.accent}44`,
              borderRadius: 12,
              padding: '16px 24px',
              display: 'flex',
              gap: 20,
              alignItems: 'center',
            }}
          >
            <span
              style={{
                fontSize: 15,
                fontWeight: 800,
                letterSpacing: '0.18em',
                color: topic.accent,
                flexShrink: 0,
              }}
            >
              TRADE-OFF
            </span>
            <span style={{fontSize: fitSize(q.tradeoff.point.length, 25, 19, 50), lineHeight: 1.4}}>
              {q.tradeoff.point}
            </span>
          </div>
        )}
      </AbsoluteFill>
    </Shell>
  );
};

export const QuestionSlide: React.FC<{
  q: Question;
  topic: TopicMeta;
  total: number;
  stage: Stage;
}> = ({q, topic, total, stage}) => {
  if (stage.kind === 'question') return <Cover q={q} topic={topic} total={total} />;
  if (stage.kind === 'intuition') return <Idea q={q} topic={topic} total={total} />;
  return <Notes q={q} topic={topic} total={total} stage={stage} />;
};

/** Topic title card shown once at the start of each topic block. */
export const TopicCard: React.FC<{topic: TopicMeta; count: number; minutes: number}> = ({
  topic,
  count,
  minutes,
}) => (
  <Shell accent={topic.accent}>
    <AbsoluteFill
      style={{
        padding: 120,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          fontSize: 26,
          letterSpacing: '0.3em',
          textTransform: 'uppercase',
          color: theme.textDim,
          marginBottom: 30,
        }}
      >
        Senior interview prep
      </div>
      <div
        style={{
          fontSize: 170,
          fontWeight: 800,
          letterSpacing: '-0.04em',
          lineHeight: 1,
          color: topic.accent,
        }}
      >
        {topic.title}
      </div>
      <div style={{height: 6, width: 220, background: topic.accent, margin: '48px 0', borderRadius: 3}} />
      <div style={{fontSize: 34, color: theme.textSoft, fontWeight: 500}}>
        {count} questions · {minutes} min
      </div>
    </AbsoluteFill>
  </Shell>
);
