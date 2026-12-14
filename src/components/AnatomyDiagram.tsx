import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { AnatomyDiagramData } from '../types/grammar';
import { isValidGrammarRole } from '../utils/grammarEngine';
import { BidiText } from './BidiText';

interface ComputedArrow {
  x1: number;
  x2: number;
  midX: number;
  yBase: number;
  arcHeight: number;
  boxW: number;
  boxY: number;
  color: string;
  label: string;
  from: number;
  to: number;
}

interface AnatomyDiagramProps {
  diagram: AnatomyDiagramData;
  diagramIndex: number;
  onSpeak: (text: string) => void;
}

export const AnatomyDiagram: React.FC<AnatomyDiagramProps> = ({
  diagram,
  diagramIndex,
  onSpeak,
}) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const tokenRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [focusedIdx, setFocusedIdx] = useState<number | null>(null);
  const [svgWidth, setSvgWidth] = useState<number>(600);
  const [computedArrows, setComputedArrows] = useState<ComputedArrow[]>([]);

  const tokens = diagram.tokens || [];
  const arrows = diagram.arrows || [];
  const fullSentence = tokens.map(t => t.word).join(' ');

  const recomputeArrows = useCallback(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const wrapRect = wrap.getBoundingClientRect();
    setSvgWidth(Math.max(wrap.scrollWidth, wrapRect.width || 300));

    const next: ComputedArrow[] = [];
    arrows.forEach((arr, aIdx) => {
      const fromEl = tokenRefs.current[arr.from];
      const toEl = tokenRefs.current[arr.to];
      if (!fromEl || !toEl) return;

      const r1 = fromEl.getBoundingClientRect();
      const r2 = toEl.getBoundingClientRect();
      const x1 = r1.left - wrapRect.left + r1.width / 2 + wrap.scrollLeft;
      const x2 = r2.left - wrapRect.left + r2.width / 2 + wrap.scrollLeft;
      const yBase = 70;
      const arcHeight = Math.max(14, 52 - aIdx * 16);
      const midX = (x1 + x2) / 2;
      const labelStr = String(arr.label || '');
      const boxW = Math.max(106, labelStr.length * 8.4 + 28);
      const boxY = Math.max(2, arcHeight - 24);

      next.push({
        x1,
        x2,
        midX,
        yBase,
        arcHeight,
        boxW,
        boxY,
        color: arr.color || '#fbbf24',
        label: labelStr,
        from: arr.from,
        to: arr.to,
      });
    });
    setComputedArrows(next);
  }, [arrows]);

  useLayoutEffect(() => {
    const raf = requestAnimationFrame(recomputeArrows);
    return () => cancelAnimationFrame(raf);
  }, [recomputeArrows, diagram]);

  useEffect(() => {
    const handleResize = () => recomputeArrows();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [recomputeArrows]);

  const connectedSet = new Set<number>();
  if (focusedIdx !== null) {
    connectedSet.add(focusedIdx);
    arrows.forEach(a => {
      if (a.from === focusedIdx || a.to === focusedIdx) {
        connectedSet.add(a.from);
        connectedSet.add(a.to);
      }
    });
  }

  return (
    <div className="anatomy-card" id={`anat-card-${diagramIndex}`}>
      <div className="anatomy-header">
        <span className="anatomy-label">
          🔬 <BidiText text={diagram.label} />
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            👆 المس أي كلمة لعزل أسهمها
          </span>
          <button
            type="button"
            className="speak-btn"
            onClick={() => onSpeak(fullSentence)}
            title="استمع للجملة كاملة"
            aria-label={`استمع للجملة: ${fullSentence}`}
          >
            🔊
          </button>
        </div>
      </div>

      <div
        className="svg-board-container"
        ref={wrapRef}
        style={{ position: 'relative' }}
        onMouseLeave={() => setFocusedIdx(null)}
      >
        <svg
          width={svgWidth}
          height={arrows.length ? 76 : 10}
          style={{ width: '100%', height: arrows.length ? '76px' : '10px', display: 'block', overflow: 'visible' }}
          aria-hidden="true"
        >
          <defs>
            {computedArrows.map((arr, aIdx) => (
              <marker
                key={aIdx}
                id={`arrow-${diagramIndex}-${aIdx}`}
                markerWidth="8"
                markerHeight="8"
                refX="6"
                refY="3"
                orient="auto"
              >
                <path d="M0,0 L0,6 L7,3 z" fill={arr.color} />
              </marker>
            ))}
          </defs>
          {computedArrows.map((arr, aIdx) => {
            const dimmed =
              focusedIdx !== null && arr.from !== focusedIdx && arr.to !== focusedIdx;
            return (
              <g
                key={aIdx}
                className={`svg-arrow-group ${dimmed ? 'dimmed' : ''}`}
              >
                <path
                  d={`M ${arr.x1} ${arr.yBase} Q ${arr.midX} ${arr.arcHeight - 25} ${arr.x2} ${arr.yBase - 4}`}
                  fill="none"
                  stroke={arr.color}
                  strokeWidth="2.4"
                  strokeDasharray="5,3"
                  markerEnd={`url(#arrow-${diagramIndex}-${aIdx})`}
                />
                <rect
                  x={arr.midX - arr.boxW / 2}
                  y={arr.boxY}
                  width={arr.boxW}
                  height={22}
                  rx={7}
                  fill="#04120d"
                  stroke={arr.color}
                  strokeWidth="1"
                />
                <text
                  x={arr.midX}
                  y={arr.boxY + 15}
                  fill={arr.color}
                  fontFamily="Alyamama, Baloo Bhaijaan 2, sans-serif"
                  fontSize="11.5"
                  fontWeight="400"
                  textAnchor="middle"
                >
                  {arr.label}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="tokens-row">
          {tokens.map((tok, tIdx) => {
            const roleClass = isValidGrammarRole(tok.role) ? `role-${tok.role}` : 'role-obj';
            const isActive = focusedIdx === tIdx;
            const isDimmed = focusedIdx !== null && !connectedSet.has(tIdx);
            return (
              <button
                type="button"
                key={tIdx}
                ref={el => {
                  tokenRefs.current[tIdx] = el;
                }}
                className={`token-block ${roleClass} ${isActive ? 'active-focus' : ''} ${
                  isDimmed ? 'dimmed' : ''
                }`}
                onMouseEnter={() => setFocusedIdx(tIdx)}
                onClick={() => setFocusedIdx(prev => (prev === tIdx ? null : tIdx))}
              >
                <div className="token-word">{tok.word}</div>
                <div className="token-role">{tok.roleLabel || ''}</div>
                {tok.subNote && (
                  <div className="token-note">
                    <BidiText text={tok.subNote} />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
