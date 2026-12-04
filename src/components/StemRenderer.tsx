import React, { useMemo } from "react";
import katex from "katex";

interface StemMessageBodyProps {
  text: string;
  enabled: boolean;
}

interface ParsedBlock {
  type: "text" | "math-block" | "mermaid" | "chart";
  content: string;
}

function renderKatexHtml(expr: string, displayMode: boolean): string {
  try {
    return katex.renderToString(expr.trim(), {
      displayMode,
      throwOnError: false,
      strict: false,
    });
  } catch {
    return expr;
  }
}

function renderBoldAndCode(segment: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const regex = /\*\*([^*]+?)\*\*|`([^`\n]+?)`/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = regex.exec(segment)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(segment.slice(lastIndex, match.index));
    }
    if (match[1] !== undefined) {
      nodes.push(
        <strong
          key={`${keyPrefix}-b-${idx++}`}
          className="font-semibold text-[#111827] dark:text-white"
        >
          {match[1]}
        </strong>
      );
    } else if (match[2] !== undefined) {
      nodes.push(
        <code
          key={`${keyPrefix}-c-${idx++}`}
          className="font-mono text-[12.5px] px-1.5 py-0.5 rounded-md bg-slate-900/10 dark:bg-white/12"
        >
          {match[2]}
        </code>
      );
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < segment.length) {
    nodes.push(segment.slice(lastIndex));
  }
  return nodes;
}

function renderInlineFormatted(
  line: string,
  enableMath: boolean,
  keyPrefix: string
): React.ReactNode[] {
  if (!enableMath) {
    return renderBoldAndCode(line, keyPrefix);
  }
  const parts: React.ReactNode[] = [];
  const regex = /\$([^$\n]+?)\$/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(
        ...renderBoldAndCode(
          line.slice(lastIndex, match.index),
          `${keyPrefix}-s${keyIdx}`
        )
      );
    }
    const html = renderKatexHtml(match[1], false);
    parts.push(
      <span
        key={`${keyPrefix}-im-${keyIdx++}`}
        className="inline-block align-middle px-0.5"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < line.length) {
    parts.push(
      ...renderBoldAndCode(line.slice(lastIndex), `${keyPrefix}-tail`)
    );
  }
  return parts;
}

type TextSegment =
  | { kind: "paragraph"; lines: string[] }
  | { kind: "ol"; items: { num: string; text: string }[] }
  | { kind: "ul"; items: string[] };

function parseTextSegments(content: string): TextSegment[] {
  const lines = content.split("\n");
  const segments: TextSegment[] = [];

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      // Blank line terminates current paragraph/list naturally
      const last = segments[segments.length - 1];
      if (last && last.kind === "paragraph") {
        segments.push({ kind: "paragraph", lines: [] });
      }
      continue;
    }

    const numMatch = rawLine.match(/^\s*(\d+)[.)]\s+(.*)$/);
    if (numMatch) {
      const last = segments[segments.length - 1];
      if (last && last.kind === "ol") {
        last.items.push({ num: numMatch[1], text: numMatch[2] });
      } else {
        segments.push({
          kind: "ol",
          items: [{ num: numMatch[1], text: numMatch[2] }],
        });
      }
      continue;
    }

    const bulletMatch = rawLine.match(/^\s*[-*•]\s+(.*)$/);
    if (bulletMatch) {
      const last = segments[segments.length - 1];
      if (last && last.kind === "ul") {
        last.items.push(bulletMatch[1]);
      } else {
        segments.push({ kind: "ul", items: [bulletMatch[1]] });
      }
      continue;
    }

    const last = segments[segments.length - 1];
    if (last && last.kind === "paragraph") {
      last.lines.push(trimmed);
    } else {
      segments.push({ kind: "paragraph", lines: [trimmed] });
    }
  }

  return segments.filter(
    (seg) => seg.kind !== "paragraph" || seg.lines.length > 0
  );
}

function FormattedTextBlock({
  content,
  enableMath,
  blockKey,
}: {
  content: string;
  enableMath: boolean;
  blockKey: string;
}) {
  const segments = useMemo(() => parseTextSegments(content), [content]);

  return (
    <div className="space-y-2.5 [overflow-wrap:anywhere]">
      {segments.map((seg, sIdx) => {
        if (seg.kind === "ol") {
          return (
            <ol
              key={`${blockKey}-ol-${sIdx}`}
              className="my-2 space-y-2 list-none pl-0"
            >
              {seg.items.map((item, iIdx) => (
                <li
                  key={`${blockKey}-oli-${sIdx}-${iIdx}`}
                  className="flex items-start gap-2.5 leading-relaxed [overflow-wrap:anywhere]"
                >
                  <span className="font-bold tabular-nums shrink-0 text-[#111827] dark:text-white">
                    {item.num}.
                  </span>
                  <span className="flex-1 min-w-0">
                    {renderInlineFormatted(
                      item.text,
                      enableMath,
                      `${blockKey}-ol-${sIdx}-${iIdx}`
                    )}
                  </span>
                </li>
              ))}
            </ol>
          );
        }

        if (seg.kind === "ul") {
          return (
            <ul
              key={`${blockKey}-ul-${sIdx}`}
              className="my-2 space-y-1.5 list-none pl-0"
            >
              {seg.items.map((item, iIdx) => (
                <li
                  key={`${blockKey}-uli-${sIdx}-${iIdx}`}
                  className="flex items-start gap-2.5 leading-relaxed [overflow-wrap:anywhere]"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 rounded-full bg-blue-500 dark:bg-sky-400 shrink-0"
                  />
                  <span className="flex-1 min-w-0">
                    {renderInlineFormatted(
                      item,
                      enableMath,
                      `${blockKey}-ul-${sIdx}-${iIdx}`
                    )}
                  </span>
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p
            key={`${blockKey}-p-${sIdx}`}
            className="leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]"
          >
            {seg.lines.map((line, lIdx) => (
              <React.Fragment key={`${blockKey}-pl-${sIdx}-${lIdx}`}>
                {lIdx > 0 && "\n"}
                {renderInlineFormatted(
                  line,
                  enableMath,
                  `${blockKey}-p-${sIdx}-${lIdx}`
                )}
              </React.Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}

function MermaidDiagramBlock({ source }: { source: string }) {
  const { nodes, edges, isHorizontal } = useMemo(() => {
    const lines = source
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("%%"));

    const horizontal = /^graph\s+LR|^flowchart\s+LR/i.test(lines[0] || "");
    const nodeMap = new Map<string, string>();
    const edgeList: { from: string; to: string; label?: string }[] = [];

    const parseNodeToken = (raw: string) => {
      const cleaned = raw.trim();
      const labelMatch = cleaned.match(/^([A-Za-z0-9_]+)\s*[\[\(\{]+([^\]\)\}]+)[\]\)\}]+$/);
      if (labelMatch) {
        nodeMap.set(labelMatch[1], labelMatch[2].replace(/^["']|["']$/g, ""));
        return labelMatch[1];
      }
      const id = cleaned.replace(/[^A-Za-z0-9_]/g, "") || cleaned;
      if (!nodeMap.has(id)) nodeMap.set(id, id);
      return id;
    };

    for (const line of lines) {
      if (/^(graph|flowchart)\s+/i.test(line)) continue;
      const arrowMatch = line.match(
        /^(.+?)\s*(?:-->|--\s*([^->]+?)\s*-->|-->\|([^|]+)\|)\s*(.+)$/
      );
      if (arrowMatch) {
        const fromId = parseNodeToken(arrowMatch[1]);
        const label = (arrowMatch[2] || arrowMatch[3] || "").trim() || undefined;
        const toId = parseNodeToken(arrowMatch[4]);
        edgeList.push({ from: fromId, to: toId, label });
      }
    }

    const nodeList = Array.from(nodeMap.entries()).map(([id, label]) => ({
      id,
      label,
    }));

    return { nodes: nodeList, edges: edgeList, isHorizontal: horizontal };
  }, [source]);

  if (nodes.length === 0) {
    return (
      <pre className="glass-recessed rounded-2xl p-3 text-xs font-mono overflow-x-auto my-2">
        {source}
      </pre>
    );
  }

  const nodeW = 128;
  const nodeH = 42;
  const gap = 42;
  const pad = 18;
  const positions = new Map<string, { x: number; y: number }>();

  nodes.forEach((n, idx) => {
    if (isHorizontal) {
      positions.set(n.id, { x: pad + idx * (nodeW + gap), y: pad + 14 });
    } else {
      positions.set(n.id, { x: pad + 20, y: pad + idx * (nodeH + gap) });
    }
  });

  const width = isHorizontal
    ? pad * 2 + nodes.length * nodeW + Math.max(0, nodes.length - 1) * gap
    : nodeW + pad * 2 + 40;
  const height = isHorizontal
    ? nodeH + pad * 2 + 28
    : pad * 2 + nodes.length * nodeH + Math.max(0, nodes.length - 1) * gap;

  return (
    <div className="glass-recessed rounded-2xl p-3 my-2.5 overflow-x-auto">
      <div className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
        Mermaid Diagram
      </div>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="max-w-full h-auto"
      >
        <defs>
          <marker
            id="mermaid-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#60A5FA" />
          </marker>
        </defs>

        {edges.map((edge, idx) => {
          const from = positions.get(edge.from);
          const to = positions.get(edge.to);
          if (!from || !to) return null;
          const x1 = isHorizontal ? from.x + nodeW : from.x + nodeW / 2;
          const y1 = isHorizontal ? from.y + nodeH / 2 : from.y + nodeH;
          const x2 = isHorizontal ? to.x : to.x + nodeW / 2;
          const y2 = isHorizontal ? to.y + nodeH / 2 : to.y;
          return (
            <g key={`e-${idx}`}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#60A5FA"
                strokeWidth="2"
                markerEnd="url(#mermaid-arrow)"
              />
              {edge.label && (
                <text
                  x={(x1 + x2) / 2}
                  y={(y1 + y2) / 2 - 5}
                  textAnchor="middle"
                  className="fill-slate-500 dark:fill-slate-300 text-[10px] font-medium"
                >
                  {edge.label}
                </text>
              )}
            </g>
          );
        })}

        {nodes.map((node) => {
          const pos = positions.get(node.id)!;
          return (
            <g key={node.id}>
              <rect
                x={pos.x}
                y={pos.y}
                width={nodeW}
                height={nodeH}
                rx="12"
                fill="rgba(59, 130, 246, 0.16)"
                stroke="rgba(96, 165, 250, 0.72)"
                strokeWidth="1.5"
              />
              <text
                x={pos.x + nodeW / 2}
                y={pos.y + nodeH / 2 + 4}
                textAnchor="middle"
                className="fill-slate-900 dark:fill-white text-[11.5px] font-semibold"
              >
                {node.label.slice(0, 18)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function MiniChartBlock({ source }: { source: string }) {
  const data = useMemo(() => {
    try {
      const parsed = JSON.parse(source) as
        | Array<{ label: string; value: number }>
        | { title?: string; data?: Array<{ label: string; value: number }> };
      if (Array.isArray(parsed)) return { title: "Chart", items: parsed };
      if (parsed && Array.isArray(parsed.data)) {
        return { title: parsed.title || "Chart", items: parsed.data };
      }
    } catch {
      // Fallback: parse "Label: 42" lines
      const items = source
        .split("\n")
        .map((line) => line.split(/[:,]/))
        .filter((parts) => parts.length >= 2 && !Number.isNaN(Number(parts[1])))
        .map((parts) => ({
          label: parts[0].trim(),
          value: Number(parts[1].trim()),
        }));
      if (items.length > 0) return { title: "Chart", items };
    }
    return { title: "Chart", items: [] as Array<{ label: string; value: number }> };
  }, [source]);

  if (data.items.length === 0) {
    return (
      <pre className="glass-recessed rounded-2xl p-3 text-xs font-mono overflow-x-auto my-2">
        {source}
      </pre>
    );
  }

  const maxVal = Math.max(...data.items.map((d) => Math.abs(d.value)), 1);

  return (
    <div className="glass-recessed rounded-2xl p-3.5 my-2.5">
      <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-3">
        {data.title}
      </div>
      <div className="flex items-end gap-2.5 h-28 pt-2">
        {data.items.slice(0, 8).map((item, idx) => {
          const pct = Math.max(8, Math.round((Math.abs(item.value) / maxVal) * 100));
          return (
            <div key={idx} className="flex-1 min-w-0 flex flex-col items-center gap-1.5 h-full justify-end">
              <span className="text-[10.5px] font-semibold tabular-nums text-slate-600 dark:text-slate-300">
                {item.value}
              </span>
              <div
                style={{ height: `${pct}%` }}
                className="w-full max-w-[38px] rounded-t-xl bg-gradient-to-t from-blue-600 via-sky-500 to-cyan-300 shadow-[0_6px_14px_-4px_rgba(59,130,246,0.55)] border border-white/40"
              />
              <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-full">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function StemMessageBody({ text, enabled }: StemMessageBodyProps) {
  const blocks = useMemo<ParsedBlock[]>(() => {
    if (!enabled) return [{ type: "text", content: text }];

    const result: ParsedBlock[] = [];
    const regex = /```(mermaid|chart)\s*\n([\s\S]*?)```|\$\$([\s\S]+?)\$\$/gi;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        result.push({ type: "text", content: text.slice(lastIndex, match.index) });
      }
      if (match[1]) {
        const lang = match[1].toLowerCase();
        result.push({
          type: lang === "mermaid" ? "mermaid" : "chart",
          content: match[2].trim(),
        });
      } else if (match[3]) {
        result.push({ type: "math-block", content: match[3].trim() });
      }
      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < text.length) {
      result.push({ type: "text", content: text.slice(lastIndex) });
    }

    return result;
  }, [text, enabled]);

  if (!enabled) {
    return (
      <FormattedTextBlock content={text} enableMath={false} blockKey="plain" />
    );
  }

  return (
    <div className="space-y-2 [overflow-wrap:anywhere]">
      {blocks.map((block, idx) => {
        if (block.type === "math-block") {
          return (
            <div
              key={idx}
              className="glass-recessed rounded-2xl px-3.5 py-2.5 my-2 overflow-x-auto text-center"
              dangerouslySetInnerHTML={{
                __html: renderKatexHtml(block.content, true),
              }}
            />
          );
        }
        if (block.type === "mermaid") {
          return <MermaidDiagramBlock key={idx} source={block.content} />;
        }
        if (block.type === "chart") {
          return <MiniChartBlock key={idx} source={block.content} />;
        }
        if (!block.content.trim()) return null;
        return (
          <FormattedTextBlock
            key={idx}
            content={block.content}
            enableMath={true}
            blockKey={`b-${idx}`}
          />
        );
      })}
    </div>
  );
}
