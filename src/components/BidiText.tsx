import React from 'react';
import { tokenizeBidiText } from '../utils/grammarEngine';

interface BidiTextProps {
  text?: string | null;
  className?: string;
}

export const BidiText: React.FC<BidiTextProps> = ({ text, className }) => {
  const segments = tokenizeBidiText(text);
  if (!segments.length) return null;

  return (
    <span className={className}>
      {segments.map((seg, idx) =>
        seg.type === 'chip' ? (
          <bdi key={idx} dir="ltr" className="en-chip">
            {seg.value}
          </bdi>
        ) : (
          <React.Fragment key={idx}>{seg.value}</React.Fragment>
        )
      )}
    </span>
  );
};
