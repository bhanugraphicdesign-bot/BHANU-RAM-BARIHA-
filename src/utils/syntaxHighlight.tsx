import React from "react";

interface Token {
  type: "plain" | "tag" | "attr" | "string" | "comment" | "keyword" | "number";
  value: string;
}

const TOKEN_COLORS: Record<Token["type"], string> = {
  plain: "text-[#1C1C1E] dark:text-slate-200",
  tag: "text-blue-700 dark:text-sky-400 font-medium",
  attr: "text-indigo-600 dark:text-indigo-300",
  string: "text-emerald-700 dark:text-emerald-400",
  comment: "text-slate-400 dark:text-slate-500 italic",
  keyword: "text-purple-700 dark:text-purple-400 font-medium",
  number: "text-amber-700 dark:text-amber-300",
};

function tokenizeLine(line: string): Token[] {
  const tokens: Token[] = [];
  const regex =
    /(<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|\/\/.*$|<\/?[a-zA-Z][a-zA-Z0-9-]*|\s+[a-zA-Z-:]+(?==)|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:const|let|var|function|return|if|else|for|while|document|window|class|async|await|true|false|null)\b|\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|s|ms)?\b)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({
        type: "plain",
        value: line.slice(lastIndex, match.index),
      });
    }

    const val = match[0];
    let type: Token["type"] = "plain";
    if (val.startsWith("<!--") || val.startsWith("/*") || val.startsWith("//")) {
      type = "comment";
    } else if (val.startsWith("<")) {
      type = "tag";
    } else if (val.startsWith('"') || val.startsWith("'")) {
      type = "string";
    } else if (/^\s+[a-zA-Z-:]+$/.test(val)) {
      type = "attr";
    } else if (/^\d/.test(val)) {
      type = "number";
    } else {
      type = "keyword";
    }

    tokens.push({ type, value: val });
    lastIndex = match.index + val.length;
  }

  if (lastIndex < line.length) {
    tokens.push({ type: "plain", value: line.slice(lastIndex) });
  }

  return tokens;
}

export function HighlightedCode({ code }: { code: string }) {
  const lines = React.useMemo(() => code.split("\n"), [code]);

  return (
    <pre className="font-mono text-[12.5px] leading-6 select-text">
      <code>
        {lines.map((line, index) => {
          const tokens = tokenizeLine(line);
          return (
            <div
              key={index}
              className="flex hover:bg-blue-500/5 dark:hover:bg-blue-400/10 rounded px-2 -mx-2"
            >
              <span className="w-11 shrink-0 select-none text-right pr-4 text-slate-400 dark:text-slate-500 tabular-nums text-[11.5px]">
                {index + 1}
              </span>
              <span className="whitespace-pre-wrap break-all flex-1">
                {tokens.length === 0 ? "\u00A0" : null}
                {tokens.map((tok, i) => (
                  <span key={i} className={TOKEN_COLORS[tok.type]}>
                    {tok.value}
                  </span>
                ))}
              </span>
            </div>
          );
        })}
      </code>
    </pre>
  );
}
