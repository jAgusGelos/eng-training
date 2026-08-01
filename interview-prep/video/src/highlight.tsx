import React from 'react';
import {theme} from './theme';

/**
 * Tiny dependency-free syntax highlighter.
 * Deliberately not a parser — it only needs to look right on short snippets,
 * and it must never throw during a 1,400-still render.
 */

const JS_KEYWORDS =
  'await|async|break|case|catch|class|const|continue|default|delete|do|else|export|extends|finally|for|from|function|get|if|implements|import|in|instanceof|interface|let|new|of|private|protected|public|readonly|return|set|static|super|switch|this|throw|try|type|typeof|var|void|while|yield|enum|declare|namespace|as|satisfies|infer|keyof|is|abstract|override';
const JS_LITERALS = 'true|false|null|undefined|NaN|Infinity';
const SQL_KEYWORDS =
  'SELECT|FROM|WHERE|JOIN|LEFT|RIGHT|INNER|OUTER|FULL|CROSS|LATERAL|ON|GROUP|BY|ORDER|HAVING|LIMIT|OFFSET|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|INDEX|UNIQUE|VIEW|MATERIALIZED|ALTER|DROP|ADD|COLUMN|PRIMARY|KEY|FOREIGN|REFERENCES|CONSTRAINT|NOT|NULL|AND|OR|IN|EXISTS|BETWEEN|LIKE|ILIKE|AS|DISTINCT|CASE|WHEN|THEN|ELSE|END|WITH|RECURSIVE|UNION|ALL|OVER|PARTITION|ROWS|RANGE|PRECEDING|FOLLOWING|CURRENT|ROW|BEGIN|COMMIT|ROLLBACK|TRANSACTION|ISOLATION|LEVEL|SERIALIZABLE|REPEATABLE|READ|COMMITTED|UNCOMMITTED|FOR|SHARE|NOWAIT|SKIP|LOCKED|EXPLAIN|ANALYZE|VACUUM|RETURNING|CONFLICT|DO|NOTHING|CASCADE|DEFAULT|CHECK|USING|ASC|DESC|COUNT|SUM|AVG|MIN|MAX|COALESCE|NULLIF|CAST|EXTRACT|NOW|INTERVAL';

type Tok = {t: string; c: keyof typeof theme.code};

const patterns = (lang: string): {re: RegExp; c: Tok['c']}[] => {
  const sql = lang === 'sql';
  const base: {re: RegExp; c: Tok['c']}[] = [
    {re: sql ? /^--[^\n]*/ : /^\/\/[^\n]*/, c: 'comment'},
    {re: /^\/\*[\s\S]*?\*\//, c: 'comment'},
    {re: /^`(?:\\.|[^`\\])*`/, c: 'string'},
    {re: /^'(?:\\.|[^'\\])*'/, c: 'string'},
    {re: /^"(?:\\.|[^"\\])*"/, c: 'string'},
    {re: /^\b\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?n?\b/, c: 'number'},
  ];
  if (sql) {
    base.push({re: new RegExp(`^\\b(?:${SQL_KEYWORDS})\\b`, 'i'), c: 'keyword'});
    base.push({re: /^\b[a-zA-Z_][\w$]*(?=\s*\()/, c: 'func'});
  } else {
    base.push({re: new RegExp(`^\\b(?:${JS_LITERALS})\\b`), c: 'number'});
    base.push({re: new RegExp(`^\\b(?:${JS_KEYWORDS})\\b`), c: 'keyword'});
    base.push({re: /^@[A-Za-z_][\w$]*/, c: 'type'});
    base.push({re: /^\b[A-Z][\w$]*\b/, c: 'type'});
    base.push({re: /^\b[a-z_$][\w$]*(?=\s*\()/, c: 'func'});
  }
  base.push({re: /^[{}()[\];:,.<>+\-*/%=!&|?~^]+/, c: 'punct'});
  return base;
};

const tokenizeLine = (line: string, lang: string): Tok[] => {
  const pats = patterns(lang);
  const out: Tok[] = [];
  let rest = line;
  let guard = 0;
  while (rest.length && guard++ < 4000) {
    const ws = /^\s+/.exec(rest);
    if (ws) {
      out.push({t: ws[0], c: 'plain'});
      rest = rest.slice(ws[0].length);
      continue;
    }
    let matched = false;
    for (const {re, c} of pats) {
      const m = re.exec(rest);
      if (m && m[0].length) {
        out.push({t: m[0], c});
        rest = rest.slice(m[0].length);
        matched = true;
        break;
      }
    }
    if (!matched) {
      const m = /^[\w$]+|^./.exec(rest) as RegExpExecArray;
      out.push({t: m[0], c: 'plain'});
      rest = rest.slice(m[0].length);
    }
  }
  return out;
};

export const CodeBlock: React.FC<{
  code: string;
  lang: string;
  fontSize: number;
  dim?: boolean;
}> = ({code, lang, fontSize, dim}) => {
  const lines = code.replace(/\t/g, '  ').split('\n');
  const gutter = String(lines.length).length;

  return (
    <pre
      style={{
        margin: 0,
        fontFamily: 'var(--mono)',
        fontSize,
        lineHeight: 1.52,
        letterSpacing: '-0.01em',
        opacity: dim ? 0.42 : 1,
        transition: 'none',
        whiteSpace: 'pre',
      }}
    >
      {lines.map((line, i) => (
        <div key={i} style={{display: 'flex', gap: fontSize * 0.9}}>
          <span
            style={{
              color: theme.textDim,
              opacity: 0.5,
              width: `${gutter}ch`,
              textAlign: 'right',
              flexShrink: 0,
              userSelect: 'none',
            }}
          >
            {i + 1}
          </span>
          <span style={{color: theme.code.plain}}>
            {tokenizeLine(line, lang).map((tok, j) => (
              <span
                key={j}
                style={{
                  color: theme.code[tok.c],
                  fontStyle: tok.c === 'comment' ? 'italic' : undefined,
                }}
              >
                {tok.t}
              </span>
            ))}
          </span>
        </div>
      ))}
    </pre>
  );
};
