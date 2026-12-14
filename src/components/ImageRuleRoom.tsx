import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { ImageDeepDiveItem, ImageRegion, ImageRuleLesson } from '../types/grammar';
import {
  DEMO_IMAGE_LESSON,
  DEMO_TEXTBOOK_SVG_DATA_URL,
  buildImageAnalysisPrompt,
  extractAndCleanJson,
  normalizeImageDeepDiveItem,
  normalizeImageLessonData,
} from '../utils/grammarEngine';
import { BidiText } from './BidiText';
import { ImageDeepDivePanel } from './ImageDeepDivePanel';
import { InteractiveImageStage } from './InteractiveImageStage';

interface ImageRuleRoomProps {
  onSpeak: (text: string) => void;
  onCopyText: (text: string, msg: string) => void;
  onShowToast: (msg: string) => void;
  onStudyParentRule: (parentRuleName: string) => void;
  onSaveImageLesson: (lesson: ImageRuleLesson, imageUrl: string, imageName: string) => void;
  initialLoadedLesson?: { imageUrl: string; imageName: string; lesson: ImageRuleLesson } | null;
}

const SECTION_TYPE_META: Record<
  'rule' | 'example' | 'exercise',
  { label: string; color: string; bg: string; border: string }
> = {
  rule: {
    label: 'قاعدة',
    color: '#34d399',
    bg: 'rgba(52, 211, 153, 0.14)',
    border: 'rgba(52, 211, 153, 0.4)',
  },
  example: {
    label: 'أمثلة',
    color: '#38bdf8',
    bg: 'rgba(56, 189, 248, 0.14)',
    border: 'rgba(56, 189, 248, 0.4)',
  },
  exercise: {
    label: 'تمرين',
    color: '#c084fc',
    bg: 'rgba(192, 132, 252, 0.15)',
    border: 'rgba(192, 132, 252, 0.4)',
  },
};

export const ImageRuleRoom: React.FC<ImageRuleRoomProps> = ({
  onSpeak,
  onCopyText,
  onShowToast,
  onStudyParentRule,
  onSaveImageLesson,
  initialLoadedLesson,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const sectionCardRefs = useRef<Array<HTMLDivElement | null>>([]);

  // Local Image Preview & Reading Enhancement State
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string>('');
  const [isObjectUrl, setIsObjectUrl] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [rotation, setRotation] = useState<number>(0);
  const [contrast, setContrast] = useState<number>(100);
  const [brightness, setBrightness] = useState<number>(100);
  const [zoom, setZoom] = useState<number>(100);

  // Interactive Hotspot Controls
  const [showRegions, setShowRegions] = useState<boolean>(true);
  const [editRegionsMode, setEditRegionsMode] = useState<boolean>(false);
  const [activeSectionIdx, setActiveSectionIdx] = useState<number | null>(null);

  // Studio & Companion Lesson State
  const [studioOpen, setStudioOpen] = useState<boolean>(true);
  const [focusQuestion, setFocusQuestion] = useState<string>('');
  const [jsonInput, setJsonInput] = useState<string>('');
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [imageLesson, setImageLesson] = useState<ImageRuleLesson | null>(null);

  // Interactive Accordion & Bridge & Exercise Reveal State
  const [bridgeOpen, setBridgeOpen] = useState<boolean>(false);
  const [openSections, setOpenSections] = useState<Record<number, boolean>>({});
  const [revealedExercises, setRevealedExercises] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (initialLoadedLesson) {
      setImageUrl(initialLoadedLesson.imageUrl);
      setImageName(initialLoadedLesson.imageName);
      setImageLesson(initialLoadedLesson.lesson);
      setIsObjectUrl(false);
      setStudioOpen(false);
      setBridgeOpen(false);
      setOpenSections({ 0: true });
      setActiveSectionIdx(0);
      setShowRegions(true);
      setEditRegionsMode(false);
      setRevealedExercises({});
    }
  }, [initialLoadedLesson]);

  // Cleanup object URLs on change/unmount
  useEffect(() => {
    return () => {
      if (isObjectUrl && imageUrl) {
        URL.revokeObjectURL(imageUrl);
      }
    };
  }, [isObjectUrl, imageUrl]);

  const handleLoadLocalFile = (file: File | null | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onShowToast('⚠️ يرجى اختيار ملف صورة صالح (PNG, JPG, WebP...).');
      return;
    }
    if (isObjectUrl && imageUrl) {
      URL.revokeObjectURL(imageUrl);
    }
    const nextUrl = URL.createObjectURL(file);
    setImageUrl(nextUrl);
    setImageName(file.name);
    setIsObjectUrl(true);
    setRotation(0);
    setContrast(100);
    setBrightness(100);
    setZoom(100);
    setEditRegionsMode(false);
    onShowToast('🖼️ تم عرض الصورة محلياً داخل المتصفح!');
  };

  const handleResetImageTools = () => {
    setRotation(0);
    setContrast(100);
    setBrightness(100);
    setZoom(100);
    onShowToast('تمت إعادة ضبط الصورة للوضع الافتراضي.');
  };

  const handleClearImage = () => {
    if (isObjectUrl && imageUrl) {
      URL.revokeObjectURL(imageUrl);
    }
    setImageUrl(null);
    setImageName('');
    setIsObjectUrl(false);
    setRotation(0);
    setContrast(100);
    setBrightness(100);
    setZoom(100);
    setEditRegionsMode(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCopyImagePrompt = () => {
    const prompt = buildImageAnalysisPrompt(focusQuestion);
    onCopyText(
      prompt,
      '✅ تم نسخ برومبت تحليل الصورة التفاعلي! أرفق الصورة مع البرومبت ثم الصق كود JSON هنا.'
    );
  };

  const handleRenderImageJson = () => {
    setJsonError(null);
    try {
      const parsed = extractAndCleanJson<Record<string, unknown>>(jsonInput);
      // Gracefully accept deep-dive JSON if pasted in the top box while a lesson is open
      if (parsed.deepDive && imageLesson) {
        const deepItem = normalizeImageDeepDiveItem(parsed);
        setImageLesson(prev =>
          prev ? { ...prev, deepNotes: [...prev.deepNotes, deepItem] } : prev
        );
        setJsonInput('');
        onShowToast('✨ تمت إضافة الشرح العميق بأسفل الصفحة!');
        return;
      }
      const normalized = normalizeImageLessonData(parsed);
      setImageLesson(normalized);
      setStudioOpen(false);
      setBridgeOpen(false);
      setOpenSections({ 0: true });
      setActiveSectionIdx(0);
      setShowRegions(true);
      setEditRegionsMode(false);
      setRevealedExercises({});
      onShowToast('🎉 تم تجهيز الصورة التفاعلية والشرح المرافق لها!');
    } catch (err) {
      setJsonError(err instanceof Error ? err.message : 'تعذر قراءة كود JSON.');
    }
  };

  const handleLoadDemoExperience = () => {
    if (isObjectUrl && imageUrl) {
      URL.revokeObjectURL(imageUrl);
    }
    const freshDemo: ImageRuleLesson = {
      ...DEMO_IMAGE_LESSON,
      sections: DEMO_IMAGE_LESSON.sections.map(s => ({
        ...s,
        region: { ...s.region },
        exercises: s.exercises.map(ex => ({ ...ex })),
      })),
      deepNotes: [],
    };
    setImageUrl(DEMO_TEXTBOOK_SVG_DATA_URL);
    setImageName('Unit 4 — Modal Passive Voice (نموذج تجريبي)');
    setIsObjectUrl(false);
    setRotation(0);
    setContrast(100);
    setBrightness(100);
    setZoom(100);
    setJsonInput(JSON.stringify(freshDemo, null, 2));
    setJsonError(null);
    setImageLesson(freshDemo);
    setStudioOpen(false);
    setBridgeOpen(false);
    setOpenSections({ 0: true });
    setActiveSectionIdx(0);
    setShowRegions(true);
    setEditRegionsMode(false);
    setRevealedExercises({});
    onShowToast('✨ تم تحميل نموذج تفاعلي! اضغط على أي إطار مرقّم فوق الصورة لتجربة التفاعل.');
  };

  const handleSelectSectionFromImage = useCallback((idx: number) => {
    setActiveSectionIdx(idx);
    setOpenSections(prev => ({ ...prev, [idx]: true }));
    window.setTimeout(() => {
      sectionCardRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  }, []);

  const handleUpdateRegion = useCallback((idx: number, nextRegion: ImageRegion) => {
    setImageLesson(prev => {
      if (!prev) return prev;
      const nextSections = prev.sections.map((sec, i) =>
        i === idx ? { ...sec, region: nextRegion } : sec
      );
      return { ...prev, sections: nextSections };
    });
  }, []);

  const toggleSection = (idx: number) => {
    const nextOpen = !openSections[idx];
    setOpenSections(prev => ({ ...prev, [idx]: nextOpen }));
    if (nextOpen) {
      setActiveSectionIdx(idx);
    }
  };

  const toggleAllSections = () => {
    if (!imageLesson) return;
    const allOpen = imageLesson.sections.every((_, i) => Boolean(openSections[i]));
    const next: Record<number, boolean> = {};
    imageLesson.sections.forEach((_, i) => {
      next[i] = !allOpen;
    });
    setOpenSections(next);
  };

  const toggleExerciseReveal = (key: string) => {
    setRevealedExercises(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleAddDeepNote = (note: ImageDeepDiveItem) => {
    setImageLesson(prev =>
      prev ? { ...prev, deepNotes: [...prev.deepNotes, note] } : prev
    );
  };

  const handleDeleteDeepNote = (id: string) => {
    setImageLesson(prev =>
      prev ? { ...prev, deepNotes: prev.deepNotes.filter(n => n.id !== id) } : prev
    );
    onShowToast('تم حذف بطاقة الشرح الإضافي.');
  };

  return (
    <section
      id="imageRoomContainer"
      className="image-room-wrapper"
      aria-label="غرفة صورة وقاعدة"
    >
      <div className="image-room-grid">
        {/* Column 1: Interactive Local Image Preview & Reading Enhancement Tools */}
        <div className="board-card image-preview-panel">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '10px',
              flexWrap: 'wrap',
              marginBottom: '12px',
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff' }}>
                🖼️ معاينة صفحة الكتاب التفاعلية
              </h2>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                {imageName ? imageName : 'تُعرض الصورة داخل متصفحك فقط دون رفعها لأي خادم'}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-sky"
                style={{ padding: '6px 12px', fontSize: '0.84rem' }}
                onClick={() => fileInputRef.current?.click()}
              >
                {imageUrl ? '🔄 تغيير الصورة' : '📁 اختر صورة'}
              </button>
              {imageUrl && (
                <button
                  type="button"
                  className="btn"
                  style={{ padding: '6px 10px', fontSize: '0.84rem', color: '#fca5a5' }}
                  onClick={handleClearImage}
                  aria-label="إزالة الصورة"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            aria-label="رفع صورة صفحة كتاب أو تمرين"
            onChange={e => handleLoadLocalFile(e.target.files?.[0])}
          />

          {/* Visual Reading & Interactive Overlay Toolbar */}
          <div className="image-toolbar" aria-label="أدوات تحسين قراءة الصورة والتفاعل معها">
            <div className="image-toolbar-actions">
              <button
                type="button"
                className="btn"
                style={{ padding: '5px 10px', fontSize: '0.8rem' }}
                onClick={() => setRotation(prev => (prev + 90) % 360)}
                disabled={!imageUrl}
              >
                ↻ تدوير 90°
              </button>
              <button
                type="button"
                className="btn"
                style={{ padding: '5px 10px', fontSize: '0.8rem' }}
                onClick={() => setZoom(prev => Math.min(250, prev + 25))}
                disabled={!imageUrl}
                aria-label="تكبير الصورة"
              >
                🔍+ تكبير
              </button>
              <button
                type="button"
                className="btn"
                style={{ padding: '5px 10px', fontSize: '0.8rem' }}
                onClick={() => setZoom(prev => Math.max(50, prev - 25))}
                disabled={!imageUrl}
                aria-label="تصغير الصورة"
              >
                🔍- تصغير
              </button>
              <button
                type="button"
                className="btn btn-amber"
                style={{ padding: '5px 10px', fontSize: '0.8rem' }}
                onClick={handleResetImageTools}
                disabled={!imageUrl}
              >
                ↺ إعادة ضبط
              </button>

              {imageUrl && imageLesson && (
                <>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ padding: '5px 12px', fontSize: '0.8rem' }}
                    onClick={() => onSaveImageLesson(imageLesson, imageUrl, imageName || 'صفحة كتاب')}
                  >
                    💾 حفظ في المكتبة
                  </button>
                  <button
                    type="button"
                    className={`btn ${showRegions ? 'btn-sky' : ''}`}
                    style={{ padding: '5px 10px', fontSize: '0.8rem' }}
                    onClick={() => {
                      setShowRegions(prev => !prev);
                      if (showRegions) setEditRegionsMode(false);
                    }}
                    aria-pressed={showRegions}
                  >
                    {showRegions ? '👁️ إخفاء الإطارات' : '👁️ إظهار الإطارات'}
                  </button>

                  {showRegions && (
                    <button
                      type="button"
                      className={`btn ${editRegionsMode ? 'btn-primary' : ''}`}
                      style={{ padding: '5px 10px', fontSize: '0.8rem' }}
                      onClick={() => {
                        const next = !editRegionsMode;
                        setEditRegionsMode(next);
                        onShowToast(
                          next
                            ? '✋ اسحب أي إطار لتحريكه أو اسحب الزاوية الذهبية لتغيير حجمه.'
                            : '✅ تم حفظ مواضع الإطارات وتفعيل النقر للشرح.'
                        );
                      }}
                      aria-pressed={editRegionsMode}
                    >
                      {editRegionsMode ? '✅ إنهاء الضبط' : '🎯 ضبط الإطارات'}
                    </button>
                  )}
                </>
              )}

              <span
                className="en-text"
                style={{
                  marginRight: 'auto',
                  fontSize: '0.78rem',
                  color: 'var(--text-muted)',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {zoom}% · {rotation}°
              </span>
            </div>

            <div className="image-sliders-grid">
              <div className="slider-control">
                <label htmlFor="imageContrastSlider">
                  <span>التباين (Contrast)</span>
                  <span className="en-text" style={{ fontVariantNumeric: 'tabular-nums' }}>
                    {contrast}%
                  </span>
                </label>
                <input
                  id="imageContrastSlider"
                  type="range"
                  min={80}
                  max={200}
                  step={5}
                  value={contrast}
                  onChange={e => setContrast(Number(e.target.value))}
                  disabled={!imageUrl}
                />
              </div>

              <div className="slider-control">
                <label htmlFor="imageBrightnessSlider">
                  <span>السطوع (Brightness)</span>
                  <span className="en-text" style={{ fontVariantNumeric: 'tabular-nums' }}>
                    {brightness}%
                  </span>
                </label>
                <input
                  id="imageBrightnessSlider"
                  type="range"
                  min={70}
                  max={160}
                  step={5}
                  value={brightness}
                  onChange={e => setBrightness(Number(e.target.value))}
                  disabled={!imageUrl}
                />
              </div>
            </div>

            {imageUrl && imageLesson && showRegions && (
              <div
                className="ar-badge-font"
                style={{
                  fontSize: '0.78rem',
                  color: editRegionsMode ? '#fde68a' : '#7dd3fc',
                  paddingTop: '4px',
                  borderTop: '1px solid rgba(255,255,255,0.08)',
                }}
              >
                {editRegionsMode
                  ? '✋ وضع ضبط الإطارات مفعّل: اسحب الإطار لتحريكه، أو اسحب المربع الذهبي في الزاوية لتغيير حجمه.'
                  : '👆 اضغط على أي إطار مرقّم فوق الصورة لفتح شرحه المقابل فوراً (ويمكنك التمرير بحرية لأعلى وأسفل عند التكبير).'}
              </div>
            )}
          </div>

          {/* Dropzone or Interactive Image Stage */}
          {!imageUrl ? (
            <div
              className={`image-dropzone ${isDragging ? 'dragging' : ''}`}
              onDragOver={e => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={e => {
                e.preventDefault();
                setIsDragging(false);
                handleLoadLocalFile(e.dataTransfer.files?.[0]);
              }}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
            >
              <div style={{ fontSize: '2.6rem' }} aria-hidden="true">
                📄
              </div>
              <div
                className="ar-badge-font"
                style={{ fontSize: '1.08rem', fontWeight: 700, color: '#fff' }}
              >
                اسحب وأفلت صورة صفحة الكتاب أو التمرين هنا
              </div>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', maxWidth: '340px' }}>
                بعد لصق كود الذكاء الاصطناعي ستظهر إطارات تفاعلية مرقّمة فوق الصورة؛ اضغط على
                أي جزء ليظهر شرحه فوراً.
              </p>
              <div
                style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}
              >
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={e => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                >
                  📁 اختيار صورة من جهازي
                </button>
                <button
                  type="button"
                  className="btn btn-sky"
                  onClick={e => {
                    e.stopPropagation();
                    handleLoadDemoExperience();
                  }}
                >
                  🧪 جرّب بصفحة كتاب تفاعلية
                </button>
              </div>
            </div>
          ) : (
            <InteractiveImageStage
              imageUrl={imageUrl}
              imageName={imageName}
              zoom={zoom}
              rotation={rotation}
              contrast={contrast}
              brightness={brightness}
              sections={imageLesson?.sections || []}
              activeSectionIdx={activeSectionIdx}
              showRegions={showRegions}
              editRegionsMode={editRegionsMode}
              onSelectSectionFromImage={handleSelectSectionFromImage}
              onUpdateRegion={handleUpdateRegion}
            />
          )}
        </div>

        {/* Column 2: Control Studio & Companion Explanation */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Collapsible Studio Panel */}
          <div className={`curtain-wrapper ${studioOpen ? 'open' : ''}`} style={{ marginBottom: 0 }}>
            <button
              type="button"
              className="curtain-header"
              onClick={() => setStudioOpen(prev => !prev)}
              aria-expanded={studioOpen}
            >
              <div className="curtain-header-title">
                <span>🎛️ استوديو تحليل الصورة</span>
                <span
                  className="ar-badge-font"
                  style={{
                    fontSize: '0.78rem',
                    background: 'rgba(56,189,248,0.18)',
                    padding: '2px 10px',
                    borderRadius: '99px',
                    color: '#bae6fd',
                  }}
                >
                  {studioOpen
                    ? 'اضغط للطي وتوسيع مساحة الشرح'
                    : 'اضغط لفتح الاستوديو وتحليل صورة أخرى'}
                </span>
              </div>
              <span style={{ fontSize: '1.05rem', color: 'var(--emerald-light)' }}>
                {studioOpen ? '▲' : '▼'}
              </span>
            </button>

            {studioOpen && (
              <div
                className="curtain-body"
                style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
              >
                <div>
                  <label
                    htmlFor="imageFocusInput"
                    style={{
                      display: 'block',
                      fontSize: '0.85rem',
                      color: 'var(--text-secondary)',
                      marginBottom: '6px',
                    }}
                  >
                    سؤال أو تركيز محدد حول الصورة (اختياري):
                  </label>
                  <input
                    id="imageFocusInput"
                    type="text"
                    style={{ width: '100%' }}
                    value={focusQuestion}
                    onChange={e => setFocusQuestion(e.target.value)}
                    placeholder="مثال: ركّز على شرح التمرين A ووضح لي الفرق بين العمود الأول والثاني..."
                  />
                </div>

                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-amber"
                    style={{ flex: 1 }}
                    onClick={handleCopyImagePrompt}
                  >
                    📋 نسخ برومبت تحليل الصورة
                  </button>
                  <button
                    type="button"
                    className="btn btn-sky"
                    onClick={handleLoadDemoExperience}
                  >
                    🧪 عرض مثال تجريبي
                  </button>
                </div>

                <div>
                  <label
                    htmlFor="imageJsonInput"
                    style={{
                      display: 'block',
                      fontSize: '0.85rem',
                      color: 'var(--text-secondary)',
                      marginBottom: '6px',
                    }}
                  >
                    الصق كود JSON القادم من الذكاء الاصطناعي:
                  </label>
                  <textarea
                    id="imageJsonInput"
                    className="json-textarea"
                    value={jsonInput}
                    onChange={e => setJsonInput(e.target.value)}
                    placeholder='الصق رد الذكاء الاصطناعي هنا (حتى لو كان داخل ```json ... ```، سيتم تنظيفه تلقائياً وتوزيع الإطارات التفاعلية فوق الصورة)...'
                  />
                </div>

                {jsonError && (
                  <div className="error-inline-banner" role="alert">
                    ⚠️ {jsonError}
                  </div>
                )}

                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                    onClick={handleRenderImageJson}
                  >
                    🚀 اعرض الشرح المرافق للصورة
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      setJsonInput('');
                      setJsonError(null);
                    }}
                  >
                    🗑️ مسح
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Interactive Companion Display Area */}
          <div className="board-card">
            {!imageLesson ? (
              <div style={{ textAlign: 'center', padding: '32px 16px' }}>
                <div style={{ fontSize: '2.4rem', marginBottom: '10px' }} aria-hidden="true">
                  🧭
                </div>
                <h3
                  style={{
                    fontSize: '1.18rem',
                    fontWeight: 800,
                    color: '#fff',
                    marginBottom: '8px',
                  }}
                >
                  مساحة الشرح التفاعلي المرافق للصورة
                </h3>
                <p
                  style={{
                    fontSize: '0.92rem',
                    color: 'var(--text-secondary)',
                    maxWidth: '460px',
                    margin: '0 auto 16px',
                  }}
                >
                  انسخ برومبت تحليل الصورة من الأعلى وأرسله مع صورتك للذكاء الاصطناعي، ثم الصق
                  كود الـ JSON هنا لتظهر إطارات تفاعلية فوق الصورة مرتبطة مباشرة ببطاقات الشرح
                  والتمارين ومساحة التعمّق بالأسفل.
                </p>
                <button
                  type="button"
                  className="btn btn-sky"
                  onClick={handleLoadDemoExperience}
                >
                  ✨ شاهد مثالاً تفاعلياً جاهزاً الآن
                </button>
              </div>
            ) : (
              <div>
                {/* Lesson Header */}
                <div
                  style={{
                    paddingBottom: '16px',
                    marginBottom: '16px',
                    borderBottom: '1px solid var(--border-emerald)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      flexWrap: 'wrap',
                      marginBottom: '8px',
                    }}
                  >
                    <span
                      className="ar-badge-font"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        background: 'rgba(56, 189, 248, 0.16)',
                        border: '1px solid rgba(56, 189, 248, 0.45)',
                        color: '#bae6fd',
                        padding: '3px 12px',
                        borderRadius: '999px',
                        fontSize: '0.84rem',
                        fontWeight: 700,
                      }}
                    >
                      🎓 المستوى المكتشف: {imageLesson.detectedLevel}
                    </span>

                    <button
                      type="button"
                      className="btn"
                      style={{ padding: '4px 11px', fontSize: '0.8rem' }}
                      onClick={toggleAllSections}
                    >
                      {imageLesson.sections.every((_, i) => Boolean(openSections[i]))
                        ? '📁 طي جميع البطاقات'
                        : '📂 فتح جميع البطاقات'}
                    </button>
                  </div>

                  <h2
                    style={{
                      fontSize: '1.5rem',
                      fontWeight: 800,
                      color: '#fff',
                      lineHeight: 1.35,
                      marginBottom: '8px',
                    }}
                  >
                    <BidiText text={imageLesson.title} />
                  </h2>

                  {imageLesson.quickSummary && (
                    <p className="focal-question-box" style={{ marginTop: 0 }}>
                      <BidiText text={imageLesson.quickSummary} />
                    </p>
                  )}
                </div>

                {/* Collapsible Golden Prerequisite Bridge (only when needed === true) */}
                {imageLesson.prerequisiteBridge.needed && (
                  <div className="bridge-alert">
                    <button
                      type="button"
                      className="bridge-trigger"
                      onClick={() => setBridgeOpen(prev => !prev)}
                      aria-expanded={bridgeOpen}
                    >
                      <span>💡 أساس مهم يحتاجه فهم هذه الصفحة (اضغط للتذكير السريع)</span>
                      <span aria-hidden="true">{bridgeOpen ? '▲' : '▼'}</span>
                    </button>

                    {bridgeOpen && (
                      <div className="bridge-body">
                        <p style={{ fontSize: '0.94rem', color: '#fef3c7', lineHeight: 1.75 }}>
                          <BidiText text={imageLesson.prerequisiteBridge.quickReminder} />
                        </p>
                        {imageLesson.prerequisiteBridge.parentRuleName && (
                          <div>
                            <button
                              type="button"
                              className="btn btn-amber bridge-cta-btn"
                              onClick={() =>
                                onStudyParentRule(imageLesson.prerequisiteBridge.parentRuleName)
                              }
                            >
                              📐 ادرس {imageLesson.prerequisiteBridge.parentRuleName} من الصفر في
                              غرفة القواعد
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Tap-to-Explain Sections (Synced Two-Way with Image Hotspots) */}
                <div>
                  <div
                    className="ar-badge-font"
                    style={{
                      fontSize: '0.9rem',
                      color: 'var(--text-secondary)',
                      marginBottom: '10px',
                      fontWeight: 700,
                    }}
                  >
                    📑 بطاقات الشرح المتسلسلة (اضغط على البطاقة أو على رقمها في الصورة):
                  </div>

                  {imageLesson.sections.map((sec, idx) => {
                    const isOpen = Boolean(openSections[idx]);
                    const isFocused = activeSectionIdx === idx;
                    const meta = SECTION_TYPE_META[sec.type] || SECTION_TYPE_META.rule;

                    return (
                      <div
                        key={`${sec.order}-${idx}`}
                        ref={el => {
                          sectionCardRefs.current[idx] = el;
                        }}
                        className={`image-section-card ${isOpen ? 'open' : ''}`}
                        style={
                          isFocused
                            ? {
                                boxShadow: '0 0 0 2px rgba(251, 191, 36, 0.45)',
                                borderColor: '#fbbf24',
                              }
                            : undefined
                        }
                      >
                        <button
                          type="button"
                          className="image-section-trigger"
                          onClick={() => toggleSection(idx)}
                          aria-expanded={isOpen}
                        >
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px',
                              flexWrap: 'wrap',
                            }}
                          >
                            <span
                              className="en-text"
                              style={{
                                width: '28px',
                                height: '28px',
                                borderRadius: '9px',
                                background: isFocused
                                  ? '#fbbf24'
                                  : isOpen
                                    ? 'var(--emerald-light)'
                                    : 'rgba(255,255,255,0.1)',
                                color: isFocused || isOpen ? '#03150e' : '#fff',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 700,
                                fontSize: '0.88rem',
                                flexShrink: 0,
                              }}
                            >
                              {sec.order}
                            </span>
                            <span style={{ fontWeight: 700, fontSize: '1rem', color: '#fff' }}>
                              <BidiText text={sec.label} />
                            </span>
                            <span
                              className="ar-badge-font"
                              style={{
                                fontSize: '0.76rem',
                                padding: '2px 9px',
                                borderRadius: '99px',
                                color: meta.color,
                                background: meta.bg,
                                border: `1px solid ${meta.border}`,
                                fontWeight: 700,
                              }}
                            >
                              {meta.label}
                            </span>
                          </div>
                          <span
                            className="ar-badge-font"
                            style={{
                              fontSize: '0.8rem',
                              color: 'var(--emerald-light)',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {isOpen ? 'إخفاء ▲' : 'اضغط للشرح ▼'}
                          </span>
                        </button>

                        {isOpen && (
                          <div className="image-section-body">
                            {sec.cleanEnglishText && (
                              <div>
                                <div
                                  className="ar-badge-font"
                                  style={{
                                    fontSize: '0.82rem',
                                    color: '#7dd3fc',
                                    marginBottom: '6px',
                                    fontWeight: 700,
                                  }}
                                >
                                  1️⃣ النص الإنجليزي الصافي (مُفرّغ بوضوح):
                                </div>
                                <div className="clean-english-box">
                                  <div
                                    className="en-text"
                                    style={{
                                      color: '#fff',
                                      fontSize: '1.05rem',
                                      lineHeight: 1.65,
                                      whiteSpace: 'pre-line',
                                      flex: 1,
                                    }}
                                  >
                                    {sec.cleanEnglishText}
                                  </div>
                                  <button
                                    type="button"
                                    className="speak-btn"
                                    onClick={() => onSpeak(sec.cleanEnglishText)}
                                    title="استمع للنص الإنجليزي"
                                    aria-label={`استمع للنص الإنجليزي في ${sec.label}`}
                                  >
                                    🔊
                                  </button>
                                </div>
                              </div>
                            )}

                            {sec.arabicTranslation && (
                              <div
                                style={{
                                  background: 'rgba(16, 185, 129, 0.08)',
                                  border: '1px solid rgba(52, 211, 153, 0.28)',
                                  borderRadius: '12px',
                                  padding: '11px 14px',
                                }}
                              >
                                <div
                                  className="ar-badge-font"
                                  style={{
                                    fontSize: '0.82rem',
                                    color: '#6ee7b7',
                                    marginBottom: '4px',
                                    fontWeight: 700,
                                  }}
                                >
                                  2️⃣ الترجمة العربية الذكية:
                                </div>
                                <p style={{ fontSize: '0.95rem', color: '#ecfdf5' }}>
                                  <BidiText text={sec.arabicTranslation} />
                                </p>
                              </div>
                            )}

                            {sec.explanation && (
                              <div
                                style={{
                                  background: 'rgba(4, 15, 11, 0.72)',
                                  border: '1px solid rgba(255, 255, 255, 0.1)',
                                  borderRadius: '12px',
                                  padding: '12px 14px',
                                }}
                              >
                                <div
                                  className="ar-badge-font"
                                  style={{
                                    fontSize: '0.82rem',
                                    color: '#fde68a',
                                    marginBottom: '4px',
                                    fontWeight: 700,
                                  }}
                                >
                                  3️⃣ الشرح التربوي المبسّط:
                                </div>
                                <p
                                  style={{ fontSize: '0.95rem', color: '#f0fdfa', lineHeight: 1.8 }}
                                >
                                  <BidiText text={sec.explanation} />
                                </p>
                              </div>
                            )}

                            {sec.exercises.length > 0 && (
                              <div>
                                <div
                                  className="ar-badge-font"
                                  style={{
                                    fontSize: '0.84rem',
                                    color: '#d8b4fe',
                                    marginBottom: '8px',
                                    fontWeight: 700,
                                  }}
                                >
                                  4️⃣ تحليل وحل التمارين ({sec.exercises.length}):
                                </div>
                                <div
                                  style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
                                >
                                  {sec.exercises.map((ex, eIdx) => {
                                    const key = `${idx}-${eIdx}`;
                                    const revealed = Boolean(revealedExercises[key]);
                                    return (
                                      <div className="exercise-item-card" key={key}>
                                        <div
                                          style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            gap: '10px',
                                          }}
                                        >
                                          <div
                                            className="en-text"
                                            style={{ color: '#fff', fontSize: '1rem', flex: 1 }}
                                          >
                                            {ex.question}
                                          </div>
                                          <button
                                            type="button"
                                            className="speak-btn"
                                            style={{
                                              width: '30px',
                                              height: '30px',
                                              fontSize: '0.85rem',
                                            }}
                                            onClick={() => onSpeak(ex.question)}
                                            aria-label={`استمع للسؤال: ${ex.question}`}
                                          >
                                            🔊
                                          </button>
                                        </div>

                                        <div>
                                          <button
                                            type="button"
                                            className={revealed ? 'btn' : 'btn btn-amber'}
                                            style={{ padding: '5px 12px', fontSize: '0.82rem' }}
                                            onClick={() => toggleExerciseReveal(key)}
                                            aria-expanded={revealed}
                                          >
                                            {revealed
                                              ? '🙈 إخفاء الإجابة والسبب'
                                              : '👁️ كشف الإجابة الصحيحة والسبب'}
                                          </button>
                                        </div>

                                        {revealed && (
                                          <div
                                            style={{
                                              background: 'rgba(16, 185, 129, 0.12)',
                                              border: '1px solid rgba(52, 211, 153, 0.35)',
                                              borderRadius: '10px',
                                              padding: '10px 12px',
                                              display: 'flex',
                                              flexDirection: 'column',
                                              gap: '6px',
                                            }}
                                          >
                                            <div
                                              style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                gap: '8px',
                                              }}
                                            >
                                              <div>
                                                <span
                                                  className="ar-badge-font"
                                                  style={{
                                                    color: '#6ee7b7',
                                                    fontSize: '0.84rem',
                                                    fontWeight: 700,
                                                  }}
                                                >
                                                  ✅ الإجابة:{' '}
                                                </span>
                                                <span
                                                  className="en-text"
                                                  style={{ color: '#fff', fontWeight: 700 }}
                                                >
                                                  {ex.answer}
                                                </span>
                                              </div>
                                              <button
                                                type="button"
                                                className="speak-btn"
                                                style={{
                                                  width: '28px',
                                                  height: '28px',
                                                  fontSize: '0.8rem',
                                                }}
                                                onClick={() => onSpeak(ex.answer)}
                                                aria-label={`استمع للإجابة: ${ex.answer}`}
                                              >
                                                🔊
                                              </button>
                                            </div>
                                            {ex.why && (
                                              <div
                                                style={{ fontSize: '0.88rem', color: '#fef3c7' }}
                                              >
                                                💡 <strong className="ar-badge-font">السبب:</strong>{' '}
                                                <BidiText text={ex.why} />
                                              </div>
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Full-Width Bottom Workspace for Extra & Deep Explanations */}
      {imageLesson && (
        <>
          <ImageDeepDivePanel
            lesson={imageLesson}
            activeSectionIdx={activeSectionIdx}
            onAddDeepNote={handleAddDeepNote}
            onDeleteDeepNote={handleDeleteDeepNote}
            onSpeak={onSpeak}
            onCopyText={onCopyText}
            onShowToast={onShowToast}
          />

          <div style={{ marginTop: '20px' }}>
            <button
              type="button"
              className="btn btn-sky board-card"
              style={{
                width: '100%',
                justifyContent: 'center',
                padding: '16px 20px',
                fontSize: '1.05rem',
                fontWeight: 800,
                background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.22), rgba(16, 185, 129, 0.2))',
                border: '1px solid rgba(56, 189, 248, 0.5)',
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.3)',
              }}
              onClick={() => onStudyParentRule(imageLesson.title || imageName || 'قاعدة الصفحة')}
            >
              🧠 لم أفهم كامل القاعدة — انقلني لغرفة القواعد للشرح التفصيلي
            </button>
          </div>
        </>
      )}
    </section>
  );
};
