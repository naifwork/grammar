import React, { useState } from 'react';
import type { ImageDeepDiveItem, ImageDeepDiveMode, ImageRuleLesson } from '../types/grammar';
import {
  DEMO_IMAGE_DEEP_DIVE,
  buildImageDeepDivePrompt,
  extractAndCleanJson,
  normalizeImageDeepDiveItem,
} from '../utils/grammarEngine';
import { BidiText } from './BidiText';

interface ImageDeepDivePanelProps {
  lesson: ImageRuleLesson;
  activeSectionIdx: number | null;
  onAddDeepNote: (note: ImageDeepDiveItem) => void;
  onDeleteDeepNote: (id: string) => void;
  onSpeak: (text: string) => void;
  onCopyText: (text: string, msg: string) => void;
  onShowToast: (msg: string) => void;
}

const DEEP_MODES: Array<{
  id: ImageDeepDiveMode;
  title: string;
  desc: string;
  badgeColor: string;
}> = [
  {
    id: 'deep_explain',
    title: '🔬 شرح عميق وتفصيل نحوي',
    desc: 'تفكيك السبب الدقيق، الفروقات الخفية، وفخاخ الاختبارات',
    badgeColor: '#38bdf8',
  },
  {
    id: 'simpler',
    title: '💡 تبسيط إضافي وتشبيه حياتي',
    desc: 'إعادة شرح الجزء الصعب بأسلوب أبسط وأمثلة يومية',
    badgeColor: '#34d399',
  },
  {
    id: 'more_exercises',
    title: '📝 تمارين إضافية على الصفحة',
    desc: 'توليد تمارين جديدة متدرجة مع الإجابات والتعليل',
    badgeColor: '#c084fc',
  },
];

export const ImageDeepDivePanel: React.FC<ImageDeepDivePanelProps> = ({
  lesson,
  activeSectionIdx,
  onAddDeepNote,
  onDeleteDeepNote,
  onSpeak,
  onCopyText,
  onShowToast,
}) => {
  const [selectedMode, setSelectedMode] = useState<ImageDeepDiveMode>('deep_explain');
  const [selectedSectionLabel, setSelectedSectionLabel] = useState<string>('');
  const [questionInput, setQuestionInput] = useState<string>('');
  const [jsonInput, setJsonInput] = useState<string>('');
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [studioExpanded, setStudioExpanded] = useState<boolean>(true);
  const [revealedDeepEx, setRevealedDeepEx] = useState<Record<string, boolean>>({});

  // Sync default section dropdown if user clicks a section and hasn't manually picked one
  const effectiveTargetLabel =
    selectedSectionLabel ||
    (activeSectionIdx !== null && lesson.sections[activeSectionIdx]
      ? lesson.sections[activeSectionIdx].label
      : '');

  const handleCopyDeepPrompt = () => {
    const prompt = buildImageDeepDivePrompt({
      lesson,
      mode: selectedMode,
      targetSectionLabel: effectiveTargetLabel || undefined,
      userQuestion: questionInput,
    });
    onCopyText(
      prompt,
      '✅ تم نسخ برومبت الشرح الإضافي/العميق! الصقه في الذكاء الاصطناعي ثم الصق كود JSON هنا.'
    );
  };

  const handleApplyDeepJson = () => {
    setJsonError(null);
    try {
      const parsed = extractAndCleanJson<Record<string, unknown>>(jsonInput);
      const item = normalizeImageDeepDiveItem(parsed, selectedMode);
      onAddDeepNote(item);
      setJsonInput('');
      setQuestionInput('');
      setStudioExpanded(false);
      onShowToast('✨ تمت إضافة بطاقة الشرح العميق بأسفل الصفحة!');
    } catch (err) {
      setJsonError(err instanceof Error ? err.message : 'تعذر قراءة كود JSON.');
    }
  };

  const handleLoadDemoDeepDive = () => {
    onAddDeepNote({
      ...DEMO_IMAGE_DEEP_DIVE,
      id: `demo-deep-${Date.now()}`,
    });
    setStudioExpanded(false);
    onShowToast('✨ تم عرض نموذج للشرح العميق بأسفل الصفحة!');
  };

  return (
    <section
      id="imageDeepDiveSection"
      className="board-card deep-dive-section"
      aria-label="مساحة الشرح الإضافي والعميق"
    >
      <div className="deep-dive-header">
        <div>
          <h3 style={{ fontSize: '1.26rem', fontWeight: 800, color: '#fff', marginBottom: '4px' }}>
            🧠 مساحة الشرح الإضافي والعميق لهذه الصفحة
          </h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            تحتاج تفصيلاً أعمق لجزئية في الصورة، أو تبسيطاً إضافياً، أو تمارين جديدة؟ اطلبها
            هنا لتُحفظ وتُعرض أسفل الصفحة مباشرة.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-sky"
            style={{ fontSize: '0.84rem', padding: '6px 12px' }}
            onClick={handleLoadDemoDeepDive}
          >
            🧪 عرض مثال للشرح العميق
          </button>
          <button
            type="button"
            className="btn"
            style={{ fontSize: '0.84rem', padding: '6px 12px' }}
            onClick={() => setStudioExpanded(prev => !prev)}
            aria-expanded={studioExpanded}
          >
            {studioExpanded ? '▲ طي استوديو التعمق' : '➕ إضافة شرح عميق جديد'}
          </button>
        </div>
      </div>

      {/* Deep Dive Prompt + Paste Studio */}
      {studioExpanded && (
        <div className="deep-dive-studio">
          <div className="deep-modes-grid" role="group" aria-label="نوع الشرح الإضافي">
            {DEEP_MODES.map(m => (
              <button
                key={m.id}
                type="button"
                className={`followup-card-btn ${selectedMode === m.id ? 'active' : ''}`}
                onClick={() => setSelectedMode(m.id)}
              >
                <span style={{ fontWeight: 800, fontSize: '0.94rem', color: m.badgeColor }}>
                  {m.title}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-ar-main)',
                    fontSize: '0.8rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {m.desc}
                </span>
              </button>
            ))}
          </div>

          <div className="studio-grid" style={{ marginTop: '14px' }}>
            <div className="studio-box">
              <span className="studio-step-badge">1. حدد الجزئية وسؤالك وانسخ البرومبت</span>

              <div>
                <label
                  htmlFor="deepTargetSection"
                  style={{
                    display: 'block',
                    fontSize: '0.84rem',
                    color: 'var(--text-secondary)',
                    marginBottom: '6px',
                  }}
                >
                  الجزء المستهدف من الصورة:
                </label>
                <select
                  id="deepTargetSection"
                  style={{ width: '100%' }}
                  value={selectedSectionLabel}
                  onChange={e => setSelectedSectionLabel(e.target.value)}
                >
                  <option value="">
                    {activeSectionIdx !== null && lesson.sections[activeSectionIdx]
                      ? `تلقائي (الجزء المحدد حالياً: ${lesson.sections[activeSectionIdx].order}. ${lesson.sections[activeSectionIdx].label})`
                      : 'كامل الصفحة والقاعدة بشكل عام'}
                  </option>
                  {lesson.sections.map((sec, idx) => (
                    <option key={`${sec.order}-${idx}`} value={sec.label}>
                      {sec.order}. {sec.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="deepQuestionInput"
                  style={{
                    display: 'block',
                    fontSize: '0.84rem',
                    color: 'var(--text-secondary)',
                    marginBottom: '6px',
                  }}
                >
                  سؤالك أو النقطة التي تريد التعمق فيها (اختياري):
                </label>
                <input
                  id="deepQuestionInput"
                  type="text"
                  style={{ width: '100%' }}
                  value={questionInput}
                  onChange={e => setQuestionInput(e.target.value)}
                  placeholder="مثال: لماذا استخدمنا be الثابتة بعد should ولم نستخدم is أو been؟"
                />
              </div>

              <button
                type="button"
                className="btn btn-amber"
                style={{ width: '100%', marginTop: 'auto' }}
                onClick={handleCopyDeepPrompt}
              >
                📋 نسخ برومبت الشرح الإضافي والعميق
              </button>
            </div>

            <div className="studio-box">
              <span className="studio-step-badge">2. الصق كود JSON لإضافته بأسفل الصفحة</span>
              <textarea
                id="deepDiveJsonInput"
                className="json-textarea"
                style={{ minHeight: '122px' }}
                aria-label="صندوق لصق كود JSON للشرح الإضافي والعميق"
                value={jsonInput}
                onChange={e => {
                  setJsonInput(e.target.value);
                  if (jsonError) setJsonError(null);
                }}
                placeholder="الصق رد الذكاء الاصطناعي (JSON) هنا لإضافته كبطاقة شرح عميق بالأسفل..."
              />
              {jsonError && (
                <div className="error-inline-banner" role="alert">
                  ⚠️ {jsonError}
                </div>
              )}
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  onClick={handleApplyDeepJson}
                >
                  ➕ أضف للشرح العميق بالأسفل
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
          </div>
        </div>
      )}

      {/* Rendered Deep Explanation Cards */}
      {lesson.deepNotes.length > 0 && (
        <div className="deep-notes-list">
          {lesson.deepNotes.map((note, nIdx) => {
            const modeMeta = DEEP_MODES.find(m => m.id === note.mode) || DEEP_MODES[0];
            return (
              <article key={note.id} className="deep-note-card">
                <div className="deep-note-head">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span
                        className="ar-badge-font"
                        style={{
                          fontSize: '0.76rem',
                          padding: '2px 10px',
                          borderRadius: '99px',
                          color: modeMeta.badgeColor,
                          background: 'rgba(255,255,255,0.06)',
                          border: `1px solid ${modeMeta.badgeColor}`,
                          fontWeight: 700,
                        }}
                      >
                        {modeMeta.title}
                      </span>
                      {note.targetSectionLabel && (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          🎯 مرتبط بـ: <BidiText text={note.targetSectionLabel} />
                        </span>
                      )}
                    </div>
                    <h4 style={{ fontSize: '1.16rem', fontWeight: 800, color: '#fff' }}>
                      {nIdx + 1}. <BidiText text={note.title} />
                    </h4>
                  </div>

                  <button
                    type="button"
                    className="btn"
                    style={{ padding: '4px 10px', fontSize: '0.8rem', color: '#fca5a5' }}
                    onClick={() => onDeleteDeepNote(note.id)}
                    aria-label={`حذف الشرح العميق: ${note.title}`}
                  >
                    🗑️
                  </button>
                </div>

                <div className="deep-note-grid">
                  {note.keyInsight && (
                    <div className="deep-insight-box">
                      <div
                        className="ar-badge-font"
                        style={{ color: '#6ee7b7', fontSize: '0.84rem', fontWeight: 700, marginBottom: '4px' }}
                      >
                        💎 الفكرة الجوهرية:
                      </div>
                      <p style={{ fontSize: '0.95rem', color: '#ecfdf5', lineHeight: 1.75 }}>
                        <BidiText text={note.keyInsight} />
                      </p>
                    </div>
                  )}

                  {note.detailedExplanation && (
                    <div className="deep-detail-box">
                      <div
                        className="ar-badge-font"
                        style={{ color: '#7dd3fc', fontSize: '0.84rem', fontWeight: 700, marginBottom: '4px' }}
                      >
                        📖 الشرح التفصيلي:
                      </div>
                      <p style={{ fontSize: '0.95rem', color: '#f0fdfa', lineHeight: 1.8 }}>
                        <BidiText text={note.detailedExplanation} />
                      </p>
                    </div>
                  )}
                </div>

                {note.commonTrap && (
                  <div className="deep-trap-box">
                    <span
                      className="ar-badge-font"
                      style={{ color: '#fde68a', fontSize: '0.85rem', fontWeight: 700 }}
                    >
                      ⚠️ فخ شائع احذر منه:{' '}
                    </span>
                    <span style={{ fontSize: '0.92rem', color: '#fef3c7' }}>
                      <BidiText text={note.commonTrap} />
                    </span>
                  </div>
                )}

                {note.extraExamples.length > 0 && (
                  <div>
                    <div
                      className="ar-badge-font"
                      style={{ color: '#7dd3fc', fontSize: '0.86rem', fontWeight: 700, marginBottom: '8px' }}
                    >
                      🎯 أمثلة إضافية مسموعة:
                    </div>
                    <div className="deep-examples-grid">
                      {note.extraExamples.map((ex, eIdx) => (
                        <div className="example-card" style={{ marginBottom: 0 }} key={eIdx}>
                          <div className="example-top" style={{ marginBottom: '6px' }}>
                            <div className="en-text" style={{ color: '#fff', fontSize: '1.02rem' }}>
                              {ex.en}
                            </div>
                            <button
                              type="button"
                              className="speak-btn"
                              style={{ width: '32px', height: '32px', fontSize: '0.9rem' }}
                              onClick={() => onSpeak(ex.en)}
                              aria-label={`استمع للمثال: ${ex.en}`}
                            >
                              🔊
                            </button>
                          </div>
                          <div style={{ color: '#ecfdf5', fontSize: '0.9rem', fontWeight: 600 }}>
                            <BidiText text={ex.ar} />
                          </div>
                          {ex.note && (
                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: '4px' }}>
                              🔑 <BidiText text={ex.note} />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {note.extraExercises.length > 0 && (
                  <div>
                    <div
                      className="ar-badge-font"
                      style={{ color: '#d8b4fe', fontSize: '0.86rem', fontWeight: 700, marginBottom: '8px' }}
                    >
                      ✍️ تمارين إضافية للتثبيت ({note.extraExercises.length}):
                    </div>
                    <div className="deep-examples-grid">
                      {note.extraExercises.map((ex, xIdx) => {
                        const key = `${note.id}-${xIdx}`;
                        const isRev = Boolean(revealedDeepEx[key]);
                        return (
                          <div className="exercise-item-card" key={key}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', alignItems: 'center' }}>
                              <div className="en-text" style={{ color: '#fff', fontSize: '0.98rem', flex: 1 }}>
                                {ex.question}
                              </div>
                              <button
                                type="button"
                                className="speak-btn"
                                style={{ width: '28px', height: '28px', fontSize: '0.8rem' }}
                                onClick={() => onSpeak(ex.question)}
                                aria-label={`استمع للتمرين: ${ex.question}`}
                              >
                                🔊
                              </button>
                            </div>
                            <div>
                              <button
                                type="button"
                                className={isRev ? 'btn' : 'btn btn-amber'}
                                style={{ padding: '4px 11px', fontSize: '0.8rem' }}
                                onClick={() =>
                                  setRevealedDeepEx(prev => ({ ...prev, [key]: !prev[key] }))
                                }
                              >
                                {isRev ? '🙈 إخفاء الإجابة' : '👁️ كشف الإجابة والسبب'}
                              </button>
                            </div>
                            {isRev && (
                              <div
                                style={{
                                  background: 'rgba(16, 185, 129, 0.12)',
                                  border: '1px solid rgba(52, 211, 153, 0.35)',
                                  borderRadius: '10px',
                                  padding: '9px 11px',
                                }}
                              >
                                <div>
                                  <span className="ar-badge-font" style={{ color: '#6ee7b7', fontSize: '0.82rem', fontWeight: 700 }}>
                                    ✅ الإجابة:{' '}
                                  </span>
                                  <span className="en-text" style={{ color: '#fff', fontWeight: 700 }}>
                                    {ex.answer}
                                  </span>
                                </div>
                                {ex.why && (
                                  <div style={{ fontSize: '0.84rem', color: '#fef3c7', marginTop: '4px' }}>
                                    💡 <BidiText text={ex.why} />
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
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
