import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { ImageRegion, ImageSection } from '../types/grammar';

interface InteractiveImageStageProps {
  imageUrl: string;
  imageName: string;
  zoom: number;
  rotation: number;
  contrast: number;
  brightness: number;
  sections: ImageSection[];
  activeSectionIdx: number | null;
  showRegions: boolean;
  editRegionsMode: boolean;
  onSelectSectionFromImage: (idx: number) => void;
  onUpdateRegion: (idx: number, nextRegion: ImageRegion) => void;
}

const REGION_COLOR_MAP: Record<
  'rule' | 'example' | 'exercise',
  { stroke: string; fill: string; activeFill: string; badgeBg: string }
> = {
  rule: {
    stroke: '#10b981',
    fill: 'rgba(16, 185, 129, 0.12)',
    activeFill: 'rgba(16, 185, 129, 0.24)',
    badgeBg: '#059669',
  },
  example: {
    stroke: '#0ea5e9',
    fill: 'rgba(14, 165, 233, 0.12)',
    activeFill: 'rgba(14, 165, 233, 0.24)',
    badgeBg: '#0284c7',
  },
  exercise: {
    stroke: '#a855f7',
    fill: 'rgba(168, 85, 247, 0.13)',
    activeFill: 'rgba(168, 85, 247, 0.26)',
    badgeBg: '#9333ea',
  },
};

interface DragState {
  idx: number;
  mode: 'move' | 'resize';
  startClientX: number;
  startClientY: number;
  origRegion: ImageRegion;
}

export const InteractiveImageStage: React.FC<InteractiveImageStageProps> = ({
  imageUrl,
  imageName,
  zoom,
  rotation,
  contrast,
  brightness,
  sections,
  activeSectionIdx,
  showRegions,
  editRegionsMode,
  onSelectSectionFromImage,
  onUpdateRegion,
}) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [viewportWidth, setViewportWidth] = useState<number>(460);
  const [naturalDims, setNaturalDims] = useState<{ w: number; h: number }>({ w: 800, h: 1040 });
  const [dragState, setDragState] = useState<DragState | null>(null);

  // Measure viewport inner width so 100% zoom fits cleanly and >100% scales smoothly
  const measureViewport = useCallback(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const innerW = Math.max(240, vp.clientWidth - 28);
    setViewportWidth(innerW);
  }, []);

  useEffect(() => {
    measureViewport();
    const vp = viewportRef.current;
    if (!vp || typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measureViewport);
      return () => window.removeEventListener('resize', measureViewport);
    }
    const ro = new ResizeObserver(measureViewport);
    ro.observe(vp);
    return () => ro.disconnect();
  }, [measureViewport]);

  const aspectRatio = naturalDims.w > 0 ? naturalDims.h / naturalDims.w : 1.3;
  const isSideways = rotation === 90 || rotation === 270;

  // Compute exact unrotated image size at current zoom so 100% fits width cleanly
  const baseFitWidth = isSideways
    ? Math.min(viewportWidth, viewportWidth / Math.max(0.5, aspectRatio))
    : viewportWidth;
  const displayW = Math.max(160, Math.round((baseFitWidth * zoom) / 100));
  const displayH = Math.max(160, Math.round(displayW * aspectRatio));

  // Bounding box after rotation — guarantees accurate scrollbars from top to bottom!
  const sizerW = isSideways ? displayH : displayW;
  const sizerH = isSideways ? displayW : displayH;

  const lastScrolledIdxRef = useRef<number | null>(null);

  // Scroll the viewport cleanly only when activeSectionIdx actually changes
  // (never hijack the user's scroll position when zooming, rotating, or adjusting frames)
  useEffect(() => {
    if (activeSectionIdx === null || !sections[activeSectionIdx]) {
      lastScrolledIdxRef.current = null;
      return;
    }
    if (lastScrolledIdxRef.current === activeSectionIdx) return;
    lastScrolledIdxRef.current = activeSectionIdx;

    const vp = viewportRef.current;
    if (!vp) return;
    const reg = sections[activeSectionIdx].region;
    const centerPctX = (reg.x + reg.width / 2) / 100;
    const centerPctY = (reg.y + reg.height / 2) / 100;

    // Map normalized point through current rotation
    let rx = centerPctX;
    let ry = centerPctY;
    if (rotation === 90) {
      rx = 1 - centerPctY;
      ry = centerPctX;
    } else if (rotation === 180) {
      rx = 1 - centerPctX;
      ry = 1 - centerPctY;
    } else if (rotation === 270) {
      rx = centerPctY;
      ry = 1 - centerPctX;
    }

    const targetY = Math.max(0, ry * sizerH - vp.clientHeight * 0.42);
    const targetX = Math.max(0, rx * sizerW - vp.clientWidth * 0.5);
    if (sizerH > vp.clientHeight || sizerW > vp.clientWidth) {
      vp.scrollTo({ top: targetY, left: targetX, behavior: 'smooth' });
    }
  }, [activeSectionIdx, sections, rotation, sizerH, sizerW]);

  // Pointer drag / resize handling for adjusting AI-estimated boxes
  useEffect(() => {
    if (!dragState) return;

    const handlePointerMove = (e: PointerEvent) => {
      const screenDx = e.clientX - dragState.startClientX;
      const screenDy = e.clientY - dragState.startClientY;

      // Inverse-rotate pointer delta into image-local coordinates
      let localDx = screenDx;
      let localDy = screenDy;
      if (rotation === 90) {
        localDx = screenDy;
        localDy = -screenDx;
      } else if (rotation === 180) {
        localDx = -screenDx;
        localDy = -screenDy;
      } else if (rotation === 270) {
        localDx = -screenDy;
        localDy = screenDx;
      }

      const deltaPctX = (localDx / displayW) * 100;
      const deltaPctY = (localDy / displayH) * 100;
      const orig = dragState.origRegion;

      if (dragState.mode === 'move') {
        const nextX = Math.max(0, Math.min(100 - orig.width, orig.x + deltaPctX));
        const nextY = Math.max(0, Math.min(100 - orig.height, orig.y + deltaPctY));
        onUpdateRegion(dragState.idx, {
          ...orig,
          x: Math.round(nextX * 10) / 10,
          y: Math.round(nextY * 10) / 10,
        });
      } else {
        const nextW = Math.max(10, Math.min(100 - orig.x, orig.width + deltaPctX));
        const nextH = Math.max(8, Math.min(100 - orig.y, orig.height + deltaPctY));
        onUpdateRegion(dragState.idx, {
          ...orig,
          width: Math.round(nextW * 10) / 10,
          height: Math.round(nextH * 10) / 10,
        });
      }
    };

    const handlePointerUp = () => {
      setDragState(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [dragState, rotation, displayW, displayH, onUpdateRegion]);

  return (
    <div
      ref={viewportRef}
      className="image-stage-viewport"
      data-testid="image-stage-viewport"
    >
      <div
        className="image-scroll-sizer"
        style={{
          width: `${sizerW}px`,
          height: `${sizerH}px`,
        }}
      >
        <div
          className="image-transform-layer"
          style={{
            width: `${displayW}px`,
            height: `${displayH}px`,
            transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
          }}
        >
          <img
            src={imageUrl}
            alt={imageName || 'صورة صفحة الكتاب المرفوعة'}
            className="image-stage-img"
            draggable={false}
            onLoad={e => {
              const img = e.currentTarget;
              if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                setNaturalDims({ w: img.naturalWidth, h: img.naturalHeight });
              }
            }}
            style={{
              width: '100%',
              height: '100%',
              filter: `contrast(${contrast}%) brightness(${brightness}%)`,
            }}
          />

          {/* Interactive Clickable Hotspot Regions */}
          {showRegions && sections.length > 0 && (
            <div className="image-hotspots-layer" aria-label="المناطق التفاعلية فوق الصورة">
              {sections.map((sec, idx) => {
                const isActive = activeSectionIdx === idx;
                const colors = REGION_COLOR_MAP[sec.type] || REGION_COLOR_MAP.rule;

                return (
                  <div
                    key={`${sec.order}-${idx}`}
                    role="button"
                    tabIndex={0}
                    aria-label={`الجزء ${sec.order}: ${sec.label}`}
                    aria-pressed={isActive}
                    data-testid={`image-hotspot-${idx}`}
                    className={`image-hotspot-box ${isActive ? 'active' : ''} ${
                      editRegionsMode ? 'editable' : ''
                    }`}
                    style={{
                      left: `${sec.region.x}%`,
                      top: `${sec.region.y}%`,
                      width: `${sec.region.width}%`,
                      height: `${sec.region.height}%`,
                      borderColor: colors.stroke,
                      backgroundColor: isActive ? colors.activeFill : colors.fill,
                    }}
                    onClick={e => {
                      e.stopPropagation();
                      if (!editRegionsMode) {
                        onSelectSectionFromImage(idx);
                      }
                    }}
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectSectionFromImage(idx);
                      }
                    }}
                    onPointerDown={e => {
                      if (!editRegionsMode) return;
                      e.preventDefault();
                      e.stopPropagation();
                      setDragState({
                        idx,
                        mode: 'move',
                        startClientX: e.clientX,
                        startClientY: e.clientY,
                        origRegion: { ...sec.region },
                      });
                    }}
                  >
                    <span
                      className="hotspot-order-badge"
                      style={{ backgroundColor: colors.badgeBg }}
                    >
                      <span className="en-text">{sec.order}</span>
                    </span>

                    <span className="hotspot-label-tag" dir="rtl">
                      {sec.label}
                    </span>

                    {editRegionsMode && (
                      <span
                        className="hotspot-resize-handle"
                        title="اسحب لتغيير حجم الإطار"
                        onPointerDown={e => {
                          e.preventDefault();
                          e.stopPropagation();
                          setDragState({
                            idx,
                            mode: 'resize',
                            startClientX: e.clientX,
                            startClientY: e.clientY,
                            origRegion: { ...sec.region },
                          });
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
