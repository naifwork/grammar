import React, { useState } from 'react';
import type {
  FollowupPayload,
  FollowupType,
  GrammarLesson,
  RecipeStep,
} from '../types/grammar';
import {
  buildFollowupPrompt,
  extractAndCleanJson,
  isValidGrammarRole,
} from '../utils/grammarEngine';
import { AnatomyDiagram } from './AnatomyDiagram';
import { BidiText } from './BidiText';

interface GrammarBoardProps {
  lessonBundle: GrammarLesson[];
  activeLessonIdx: number;
  onSwitchBundledLesson: (idx: number) => void;
  currentLesson: GrammarLesson;
  currentSlide: number;
  onChangeSlide: (idx: number) => void;
  showAllSlides: boolean;
  onToggleShowAll: () => void;
  projectorMode: boolean;
  onToggleProjector: () => void;
  onSaveLesson: () => void;
  onOpenCurtain: () => void;
  onSpeak: (text: string) => void;
  onCopyText: (text: string, msg: string) => void;
  onApplyFollowup: (payload: FollowupPayload) => void;
  extraNotesOpen: boolean;
  extraPopupUnlocked: boolean;
  onOpenExtraNotes: () => void;
  onCloseExtraNotes: () => void;
  onUnlockExtraPopup: () => void;
}

const SLIDE_DEFS = [
  { title: 'الفكرة الأساسية', icon: '💡' },
  { title: 'التشجير', icon: '🌳' },
  { title: 'تحليل الجملة', icon: '🏹' },
  { title: 'أمثلة وأخطاء', icon: '🎯' },
  { title: 'الاختبار', icon: '🏆' },
];

export const GrammarBoard: React.FC<GrammarBoardProps> = ({
  lessonBundle,
  activeLessonIdx,
  onSwitchBundledLesson,
  currentLesson,
  currentSlide,
  onChangeSlide,
  showAllSlides,
  onToggleShowAll,
  projectorMode,
  onToggleProjector,
  onSaveLesson,
  onOpenCurtain,
  onSpeak,
  onCopyText,
  onApplyFollowup,
  extraNotesOpen,
  extraPopupUnlocked,
  onOpenExtraNotes,
  onCloseExtraNotes,
  onUnlockExtraPopup,
}) => {
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [revealedDrills, setRevealedDrills] = useState<Record<number, boolean>>({});
  const [activeFollowupType, setActiveFollowupType] = useState<FollowupType | null>(null);
  const [branchQuestionInput, setBranchQuestionInput] = useState('');
  const [followupJsonInput, setFollowupJsonInput] = useState('');
  const [followupError, setFollowupError] = useState<string | null>(null);

  // Reset per-lesson UI states when switching lessons
  React.useEffect(() => {
    setQuizAnswers({});
    setRevealedDrills({});
    setActiveFollowupType(null);
    setFollowupJsonInput('');
    setFollowupError(null);
  }, [currentLesson.id]);

  const hasQuiz = (currentLesson.quiz || []).length > 0;
  const maxSlideIdx = hasQuiz ? 4 : 3;
  const showLegend = showAllSlides || currentSlide === 2 || currentSlide === 3;

  const renderStepCard = (st: RecipeStep, idx: number) => {
    const roleCls = isValidGrammarRole(st.role) ? `step-${st.role}` : 'step-obj';
    const isOpt = Boolean(st.optional);
    return (
      <div
        key={`${st.num}-${idx}`}
        className={`recipe-step-card ${roleCls} ${isOpt ? 'is-optional' : ''}`}
      >
        <div className="recipe-step-top">
          <span className="recipe-step-num">
            <BidiText text={String(st.num || idx + 1)} />
          </span>
          {isOpt ? (
            <span className="recipe-opt-tag">
              <BidiText text={st.optNote || 'قابل للحذف'} />
            </span>
          ) : (
            <span className="recipe-req-tag">ركن أساسي</span>
          )}
        </div>
        <div className="recipe-step-text">
          <BidiText text={st.label || ''} />
        </div>
      </div>
    );
  };

  const renderSlide0Essence = () => {
    const e = currentLesson.essence;
    const drills = e.recipe?.studentDrills || [];
    const allDrillsRevealed =
      drills.length > 0 && drills.every((_, i) => Boolean(revealedDrills[i]));

    return (
      <div className="section-box">
        <div className="pillars-grid">
          {e.whatIsIt && (
            <div className="pillar-card pillar-what">
              <div className="pillar-head" style={{ color: '#7dd3fc' }}>
                1️⃣ ماهية القاعدة (ما هي؟)
              </div>
              <p style={{ fontSize: '0.96rem', color: '#ecfdf5' }}>
                <BidiText text={e.whatIsIt} />
              </p>
            </div>
          )}

          {e.whyLogic && (
            <div className="pillar-card pillar-why">
              <div className="pillar-head" style={{ color: '#fde68a' }}>
                2️⃣ الأساس والمنطق (لماذا هكذا؟)
              </div>
              <p style={{ fontSize: '0.96rem', color: '#fef3c7' }}>
                <BidiText text={e.whyLogic} />
              </p>
            </div>
          )}

          {!e.recipe && e.howToApply && (
            <div className="pillar-card pillar-how">
              <div className="pillar-head" style={{ color: '#6ee7b7' }}>
                3️⃣ الطريقة (كيف أطبقها؟)
              </div>
              <p style={{ fontSize: '0.96rem', color: '#ecfdf5' }}>
                <BidiText text={e.howToApply} />
              </p>
            </div>
          )}
        </div>

        {e.recipe && (
          <div className="recipe-panel">
            <div className="recipe-header">
              <span className="recipe-title">
                <BidiText text={e.recipe.title || '3️⃣ طريقة كتابة الجملة (خطوات التطبيق)'} />
              </span>
              <span className="recipe-type-pill">
                {e.recipe.type === 'two_blocks'
                  ? 'ترقيم الكتلتين (شرط + نتيجة)'
                  : e.recipe.type === 'choice'
                    ? 'مفتاح الاختيار السريع'
                    : 'وصفة البناء المرقّمة'}
              </span>
            </div>

            {e.recipe.type === 'two_blocks' &&
            Array.isArray(e.recipe.block1Steps) &&
            Array.isArray(e.recipe.block2Steps) ? (
              <div className="recipe-two-blocks">
                <div className="recipe-clause-box">
                  <div className="recipe-clause-title">
                    <BidiText text={e.recipe.block1Title || 'الكتلة الأولى'} />
                  </div>
                  <div className="recipe-steps-row">
                    {e.recipe.block1Steps.map(renderStepCard)}
                  </div>
                </div>
                <div className="recipe-comma-pill">
                  <BidiText text={e.recipe.connector || '، (فاصلة)'} />
                </div>
                <div className="recipe-clause-box">
                  <div className="recipe-clause-title">
                    <BidiText text={e.recipe.block2Title || 'الكتلة الثانية'} />
                  </div>
                  <div className="recipe-steps-row">
                    {e.recipe.block2Steps.map(renderStepCard)}
                  </div>
                </div>
              </div>
            ) : (
              Array.isArray(e.recipe.steps) &&
              e.recipe.steps.length > 0 && (
                <div className="recipe-steps-row">{e.recipe.steps.map(renderStepCard)}</div>
              )
            )}

            {drills.length > 0 && (
              <div className="student-drill-box">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '8px',
                    marginBottom: '8px',
                  }}
                >
                  <span className="student-drill-title">
                    ✍️ تطبيق المتعلم المتدرج (اضغط على المرحلة لكشف الحل):
                  </span>
                  <button
                    type="button"
                    className="btn"
                    style={{ padding: '3px 10px', fontSize: '0.78rem' }}
                    onClick={() => {
                      const next: Record<number, boolean> = {};
                      drills.forEach((_, idx) => {
                        next[idx] = !allDrillsRevealed;
                      });
                      setRevealedDrills(next);
                    }}
                  >
                    👁️ إظهار / إخفاء الكل
                  </button>
                </div>

                <div className="drill-steps-list">
                  {drills.map((d, dIdx) => {
                    const isRev = Boolean(revealedDrills[dIdx]);
                    return (
                      <div
                        key={dIdx}
                        className={`drill-chip ${isRev ? 'revealed' : ''}`}
                        onClick={() =>
                          setRevealedDrills(prev => ({ ...prev, [dIdx]: true }))
                        }
                      >
                        <div>
                          <div
                            style={{ fontSize: '0.76rem', color: '#6ee7b7', fontWeight: 700 }}
                          >
                            <BidiText text={d.stage} />
                          </div>
                          {!isRev && (
                            <span className="drill-reveal-hint">👆 اضغط لكشف التطبيق</span>
                          )}
                          <div className="drill-spoiler">
                            <div className="en-text" style={{ color: '#fff', fontSize: '0.98rem' }}>
                              {d.en}
                            </div>
                            {d.ar && (
                              <div style={{ fontSize: '0.78rem', color: '#a7f3d0' }}>
                                <BidiText text={d.ar} />
                              </div>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="speak-btn"
                          style={{ width: '30px', height: '30px', fontSize: '0.85rem' }}
                          onClick={ev => {
                            ev.stopPropagation();
                            setRevealedDrills(prev => ({ ...prev, [dIdx]: true }));
                            onSpeak(d.en);
                          }}
                          title="استمع"
                          aria-label={`استمع للمثال: ${d.en}`}
                        >
                          🔊
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {!e.recipe && e.quickExampleEn && (
          <div className="live-starter-example">
            <div>
              <span
                className="ar-badge-font"
                style={{
                  fontSize: '0.8rem',
                  color: '#6ee7b7',
                  display: 'block',
                  marginBottom: '2px',
                }}
              >
                🎯 مثال تطبيقي مباشر يوضح القاعدة:
              </span>
              <div className="en-text" style={{ color: '#fff', fontSize: '1.08rem' }}>
                {e.quickExampleEn}
              </div>
              {e.quickExampleAr && (
                <div style={{ fontSize: '0.88rem', color: '#a7f3d0', marginTop: '3px' }}>
                  <BidiText text={e.quickExampleAr} />
                </div>
              )}
            </div>
            <button
              type="button"
              className="speak-btn"
              onClick={() => onSpeak(e.quickExampleEn)}
              title="استمع للمثال"
              aria-label={`استمع للمثال: ${e.quickExampleEn}`}
            >
              🔊
            </button>
          </div>
        )}

        <div className="golden-rule-box">
          <h4>🔑 القاعدة الذهبية (الخلاصة لتثبيت الفهم)</h4>
          <p style={{ fontSize: '1.04rem', color: '#fff', fontWeight: 700 }}>
            <BidiText text={e.goldenRule} />
          </p>
        </div>
      </div>
    );
  };

  const renderSlide1Tree = () => {
    const t = currentLesson.tree;
    if (!t || !t.branches || t.branches.length === 0) {
      return (
        <div className="section-box">
          <p>لا يوجد مخطط تشجيري لهذا الدرس.</p>
        </div>
      );
    }

    const pm = t.pronounMatrix;

    return (
      <div className="section-box">
        <h3>🌳 التشجير البصري للقاعدة</h3>
        {pm && (
          <div className="pronoun-matrix-grid">
            <div className="pronoun-group-card">
              <div
                className="ar-badge-font"
                style={{
                  color: '#7dd3fc',
                  fontSize: '0.86rem',
                  fontWeight: 700,
                  marginBottom: '4px',
                }}
              >
                👤 <BidiText text={pm.singularLabel || 'المفرد'} />
              </div>
              <div className="en-text" style={{ color: '#fff', fontSize: '1.05rem', marginBottom: '3px' }}>
                {pm.singularForm}
              </div>
              <div style={{ fontSize: '0.82rem', color: '#a7f3d0' }}>
                <BidiText text={pm.singularNote} />
              </div>
            </div>
            <div className="pronoun-group-card pg-plural">
              <div
                className="ar-badge-font"
                style={{
                  color: '#fde68a',
                  fontSize: '0.86rem',
                  fontWeight: 700,
                  marginBottom: '4px',
                }}
              >
                👥 <BidiText text={pm.pluralLabel || 'الجمع والمتكلم'} />
              </div>
              <div className="en-text" style={{ color: '#fff', fontSize: '1.05rem', marginBottom: '3px' }}>
                {pm.pluralForm}
              </div>
              <div style={{ fontSize: '0.82rem', color: '#fef3c7' }}>
                <BidiText text={pm.pluralNote} />
              </div>
            </div>
          </div>
        )}

        <div className="tree-wrapper">
          <div className="tree-root">
            <BidiText text={t.rootTitle} />
          </div>
          <div className="tree-trunk" />
          <div className="tree-branches-grid">
            {t.branches.map((b, idx) => (
              <div className="tree-branch-card" key={idx}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '8px',
                  }}
                >
                  <span className="branch-badge">
                    <BidiText text={b.badge} />
                  </span>
                  <button
                    type="button"
                    className="speak-btn"
                    onClick={() => onSpeak(b.exampleEn)}
                    title="استمع للمثال"
                    aria-label={`استمع للمثال: ${b.exampleEn}`}
                  >
                    🔊
                  </button>
                </div>
                {b.formula && <div className="branch-formula">{b.formula}</div>}
                <p
                  style={{
                    fontSize: '0.9rem',
                    color: 'var(--text-secondary)',
                    marginBottom: '10px',
                  }}
                >
                  🎯 <BidiText text={b.explanation} />
                </p>
                <div
                  style={{
                    background: 'rgba(16,185,129,0.1)',
                    borderRight: '3px solid var(--emerald-light)',
                    padding: '8px 12px',
                    borderRadius: '8px',
                  }}
                >
                  <div className="en-text" style={{ color: '#fff', fontSize: '1.02rem' }}>
                    {b.exampleEn}
                  </div>
                  <div style={{ fontSize: '0.84rem', color: '#a7f3d0', marginTop: '3px' }}>
                    <BidiText text={b.exampleAr} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderSlide2Anatomy = () => {
    const diagrams = currentLesson.anatomyDiagrams || [];
    if (diagrams.length === 0) {
      return (
        <div className="section-box">
          <p>لا توجد لوحات تشريحية لهذا الدرس.</p>
        </div>
      );
    }
    return (
      <>
        {diagrams.map((diag, dIdx) => (
          <AnatomyDiagram
            key={`${currentLesson.id}-diag-${dIdx}`}
            diagram={diag}
            diagramIndex={dIdx}
            onSpeak={onSpeak}
          />
        ))}
      </>
    );
  };

  const renderSlide3ExamplesAndMistakes = () => {
    const f = currentLesson.forms;
    const hasForms = Boolean(f && (f.affirmative || f.negative || f.question));

    return (
      <>
        {hasForms && f && (
          <div className="section-box">
            <h3>🔄 الصيغ الثلاث للجملة (إثبات • نفي • سؤال)</h3>
            <div className="forms-triad-grid">
              {f.affirmative && (
                <div className="form-triad-card f-aff">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span
                      className="ar-badge-font"
                      style={{ color: '#6ee7b7', fontSize: '0.84rem', fontWeight: 700 }}
                    >
                      ✅ الإثبات (Affirmative)
                    </span>
                    <button
                      type="button"
                      className="speak-btn"
                      style={{ width: '28px', height: '28px', fontSize: '0.85rem' }}
                      onClick={() => onSpeak(f.affirmative!.en)}
                      aria-label={`استمع للإثبات: ${f.affirmative.en}`}
                    >
                      🔊
                    </button>
                  </div>
                  <div className="en-text" style={{ color: '#fff', fontSize: '1.02rem' }}>
                    {f.affirmative.en}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#a7f3d0' }}>
                    <BidiText text={f.affirmative.ar} />
                  </div>
                </div>
              )}

              {f.negative && (
                <div className="form-triad-card f-neg">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span
                      className="ar-badge-font"
                      style={{ color: '#fca5a5', fontSize: '0.84rem', fontWeight: 700 }}
                    >
                      🚫 النفي (Negative)
                    </span>
                    <button
                      type="button"
                      className="speak-btn"
                      style={{ width: '28px', height: '28px', fontSize: '0.85rem' }}
                      onClick={() => onSpeak(f.negative!.en)}
                      aria-label={`استمع للنفي: ${f.negative.en}`}
                    >
                      🔊
                    </button>
                  </div>
                  <div className="en-text" style={{ color: '#fff', fontSize: '1.02rem' }}>
                    {f.negative.en}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#fecaca' }}>
                    <BidiText text={f.negative.ar} />
                  </div>
                </div>
              )}

              {f.question && (
                <div className="form-triad-card f-que">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span
                      className="ar-badge-font"
                      style={{ color: '#7dd3fc', fontSize: '0.84rem', fontWeight: 700 }}
                    >
                      ❓ السؤال (Question)
                    </span>
                    <button
                      type="button"
                      className="speak-btn"
                      style={{ width: '28px', height: '28px', fontSize: '0.85rem' }}
                      onClick={() => onSpeak(f.question!.en)}
                      aria-label={`استمع للسؤال: ${f.question.en}`}
                    >
                      🔊
                    </button>
                  </div>
                  <div className="en-text" style={{ color: '#fff', fontSize: '1.02rem' }}>
                    {f.question.en}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#bae6fd' }}>
                    <BidiText text={f.question.ar} />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="section-box">
          <h3>🎯 أمثلة ملونة ومسموعة</h3>
          {(currentLesson.examples || []).map((ex, idx) => {
            const sentenceText = (ex.parts || []).map(p => p.text).join(' ');
            return (
              <div className="example-card" key={idx}>
                <div className="example-top">
                  <div className="colored-sentence">
                    {(ex.parts || []).map((p, pIdx) => {
                      const cls = isValidGrammarRole(p.role) ? `role-${p.role}` : 'role-obj';
                      return (
                        <span key={pIdx} className={`w-pill ${cls}`}>
                          {p.text}
                        </span>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    className="speak-btn"
                    onClick={() => onSpeak(sentenceText)}
                    title="استمع للجملة"
                    aria-label={`استمع للجملة: ${sentenceText}`}
                  >
                    🔊
                  </button>
                </div>
                <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.95rem', marginBottom: '4px' }}>
                  <BidiText text={ex.arabic} />
                </div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  🔑 <BidiText text={ex.why} />
                </div>
              </div>
            );
          })}
        </div>

        {(currentLesson.mistakes || []).length > 0 && (
          <div className="section-box">
            <h3>⚠️ احذر من هذه الأخطاء</h3>
            {currentLesson.mistakes.map((m, idx) => (
              <div key={idx}>
                <div className="mistake-grid">
                  <div className="mistake-wrong">
                    <div
                      className="ar-badge-font"
                      style={{ color: '#fca5a5', fontSize: '0.84rem', marginBottom: '4px' }}
                    >
                      ❌ خطأ شائع:
                    </div>
                    <div
                      className="en-text"
                      style={{
                        textDecoration: 'line-through',
                        textDecorationThickness: '1.25px',
                        textDecorationColor: 'rgba(248,113,113,0.5)',
                        color: 'rgba(255,255,255,0.78)',
                      }}
                    >
                      {m.wrong}
                    </div>
                  </div>
                  <div className="mistake-right">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span
                        className="ar-badge-font"
                        style={{ color: '#6ee7b7', fontSize: '0.84rem', fontWeight: 700 }}
                      >
                        ✅ الصواب:
                      </span>
                      <button
                        type="button"
                        className="speak-btn"
                        style={{ width: '28px', height: '28px', fontSize: '0.85rem' }}
                        onClick={() => onSpeak(m.right)}
                        aria-label={`استمع للصواب: ${m.right}`}
                      >
                        🔊
                      </button>
                    </div>
                    <div className="en-text" style={{ color: '#fff', marginTop: '2px' }}>
                      {m.right}
                    </div>
                  </div>
                </div>
                <p style={{ fontSize: '0.85rem', color: '#fde68a', margin: '6px 0 14px 0' }}>
                  📌 السبب: <BidiText text={m.reason} />
                </p>
              </div>
            ))}
          </div>
        )}
      </>
    );
  };

  const handleToggleFollowup = (type: FollowupType) => {
    setFollowupError(null);
    if (type === 'simpler' || type === 'branch_question') {
      onUnlockExtraPopup();
    }
    setActiveFollowupType(prev => (prev === type ? null : type));
  };

  const handleApplyFollowupSubmit = () => {
    setFollowupError(null);
    try {
      const parsed = extractAndCleanJson<FollowupPayload>(followupJsonInput);
      onApplyFollowup(parsed);
      setFollowupJsonInput('');
      setActiveFollowupType(null);
    } catch (err) {
      setFollowupError(err instanceof Error ? err.message : 'تعذر قراءة كود JSON.');
    }
  };

  const renderFollowupStudio = () => (
    <div className="followup-box">
      <h4>🔄 استكمال وتعمّق على نفس القاعدة (بدون البدء من الصفر)</h4>
      <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
        تريد التدرب أكثر أو بقي في ذهنك تساؤل حول نفس القاعدة؟ اختر ما يناسبك ليُضاف مباشرة هنا:
      </p>

      <div className="followup-actions-grid">
        <button
          type="button"
          className={`followup-card-btn ${activeFollowupType === 'more_questions' ? 'active' : ''}`}
          onClick={() => handleToggleFollowup('more_questions')}
        >
          <span style={{ fontWeight: 800, fontSize: '0.96rem', color: '#e0f2fe' }}>
            ➕ أسئلة إضافية (تحدي جديد)
          </span>
          <span style={{ fontFamily: 'var(--font-ar-main)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            توليد 5 أسئلة جديدة وإضافتها للاختبار الحالي
          </span>
        </button>

        <button
          type="button"
          className={`followup-card-btn ${activeFollowupType === 'simpler' ? 'active' : ''}`}
          onClick={() => handleToggleFollowup('simpler')}
        >
          <span style={{ fontWeight: 800, fontSize: '0.96rem', color: '#e0f2fe' }}>
            🤔 لم أفهم / أريد شرحاً أبسط
          </span>
          <span style={{ fontFamily: 'var(--font-ar-main)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            إعادة تبسيط نفس القاعدة بتشبيه حياتي وأمثلة أسهل
          </span>
        </button>

        <button
          type="button"
          className={`followup-card-btn ${activeFollowupType === 'branch_question' ? 'active' : ''}`}
          onClick={() => handleToggleFollowup('branch_question')}
        >
          <span style={{ fontWeight: 800, fontSize: '0.96rem', color: '#e0f2fe' }}>
            🔍 سؤال تابع (ليش هذا الزمن؟ النفي؟...)
          </span>
          <span style={{ fontFamily: 'var(--font-ar-main)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            اسأل أي استفسار إضافي مرتبط بنفس القاعدة الحالية
          </span>
        </button>
      </div>

      {activeFollowupType && (
        <div className="followup-drawer">
          {activeFollowupType === 'more_questions' && (
            <>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '10px' }}>
                سيتم توليد <strong>5 أسئلة إضافية جديدة</strong> بنفس مستوى وتفاصيل القاعدة الحالية وإضافتها مباشرة إلى قائمة الاختبار أعلاه:
              </p>
              <div style={{ marginBottom: '12px' }}>
                <button
                  type="button"
                  className="btn btn-amber"
                  onClick={() =>
                    onCopyText(
                      buildFollowupPrompt('more_questions', currentLesson),
                      '✅ تم نسخ برومبت الأسئلة الإضافية! الصقه في الذكاء الاصطناعي ثم الصق النتيجة بالأسفل.'
                    )
                  }
                >
                  📋 1. نسخ برومبت الأسئلة الإضافية
                </button>
              </div>
            </>
          )}

          {activeFollowupType === 'simpler' && (
            <>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '10px' }}>
                سيقوم الذكاء الاصطناعي بإعادة شرح نفس القاعدة بأسلوب أبسط بكثير مع تشبيه من الحياة اليومية وإضافته كبطاقة توضيحية تابعة:
              </p>
              <div style={{ marginBottom: '12px' }}>
                <button
                  type="button"
                  className="btn btn-amber"
                  onClick={() =>
                    onCopyText(
                      buildFollowupPrompt('simpler', currentLesson),
                      '✅ تم نسخ برومبت التبسيط الإضافي! الصقه في الذكاء الاصطناعي ثم الصق النتيجة بالأسفل.'
                    )
                  }
                >
                  📋 1. نسخ برومبت التبسيط الإضافي
                </button>
              </div>
            </>
          )}

          {activeFollowupType === 'branch_question' && (
            <>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                اكتب سؤالك التابع لنفس القاعدة:
              </p>
              <input
                type="text"
                style={{ width: '100%', marginBottom: '10px' }}
                value={branchQuestionInput}
                onChange={e => setBranchQuestionInput(e.target.value)}
                placeholder="اكتب استفسارك التابع لنفس القاعدة هنا..."
              />
              <div style={{ marginBottom: '12px' }}>
                <button
                  type="button"
                  className="btn btn-amber"
                  onClick={() =>
                    onCopyText(
                      buildFollowupPrompt('branch_question', currentLesson, branchQuestionInput),
                      '✅ تم نسخ برومبت السؤال التابع! الصقه في الذكاء الاصطناعي ثم الصق النتيجة بالأسفل.'
                    )
                  }
                >
                  📋 1. نسخ برومبت السؤال التابع
                </button>
              </div>
            </>
          )}

          <textarea
            className="json-textarea"
            style={{ minHeight: '105px' }}
            value={followupJsonInput}
            onChange={e => setFollowupJsonInput(e.target.value)}
            placeholder="2. الصق كود JSON القادم من الذكاء الاصطناعي هنا..."
            aria-label="صندوق لصق JSON للمتابعة"
          />
          {followupError && (
            <div className="error-inline-banner" role="alert" style={{ marginTop: '8px' }}>
              ⚠️ {followupError}
            </div>
          )}
          <button
            type="button"
            className="btn btn-primary"
            style={{ marginTop: '10px' }}
            onClick={handleApplyFollowupSubmit}
          >
            {activeFollowupType === 'more_questions'
              ? '➕ أضف الأسئلة للاختبار الآن'
              : activeFollowupType === 'simpler'
                ? '💡 أضف الشرح المبسط للدرس'
                : '📌 ألحق الإجابة بنفس القاعدة'}
          </button>
        </div>
      )}
    </div>
  );

  const renderSlide4Quiz = () => {
    const qs = currentLesson.quiz || [];
    return (
      <>
        <div className="section-box">
          <h3>🏆 اختبر فهمك للقاعدة الآن ({qs.length} أسئلة)</h3>
          {qs.map((q, qIdx) => {
            const answeredIdx = quizAnswers[qIdx];
            const isAnswered = typeof answeredIdx === 'number';
            return (
              <div className="example-card" key={qIdx}>
                <div
                  style={{
                    fontWeight: 700,
                    color: '#fff',
                    fontSize: '1.02rem',
                    marginBottom: '12px',
                  }}
                >
                  {qIdx + 1}. <BidiText text={q.question} />
                </div>
                {(q.options || []).map((opt, oIdx) => {
                  let extraClass = '';
                  let statusIcon = '';
                  if (isAnswered) {
                    if (oIdx === q.correctIndex) {
                      extraClass = 'correct';
                      statusIcon = '✅';
                    } else if (oIdx === answeredIdx) {
                      extraClass = 'wrong';
                      statusIcon = '❌';
                    }
                  }
                  return (
                    <button
                      type="button"
                      key={oIdx}
                      className={`quiz-option-btn ${extraClass}`}
                      disabled={isAnswered}
                      onClick={() => setQuizAnswers(prev => ({ ...prev, [qIdx]: oIdx }))}
                    >
                      <span>{opt}</span>
                      <span>{statusIcon}</span>
                    </button>
                  );
                })}
                {isAnswered && (
                  <div
                    style={{
                      marginTop: '8px',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      background: 'rgba(16,185,129,0.12)',
                      color: '#a7f3d0',
                      fontSize: '0.9rem',
                    }}
                  >
                    💡 <BidiText text={q.explanation} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {renderFollowupStudio()}
      </>
    );
  };

  const extraNotes = currentLesson.extraNotes || [];
  const showCornerExtraBtn = extraPopupUnlocked || extraNotes.length > 0;

  return (
    <>
      <main className="board-card" id="mainBoard">
        {lessonBundle.length > 1 && (
          <div id="multiLessonSwitcher" className="multi-lesson-bar">
            <span
              className="ar-badge-font"
              style={{ fontSize: '0.86rem', color: '#7dd3fc', fontWeight: 700 }}
            >
              📚 القواعد المستخرجة ({lessonBundle.length}) — اختر قاعدة واحدة للتركيز:
            </span>
            {lessonBundle.map((les, idx) => (
              <button
                key={`${les.id}-${idx}`}
                type="button"
                className={`lesson-switch-pill ${idx === activeLessonIdx ? 'active' : ''}`}
                onClick={() => onSwitchBundledLesson(idx)}
              >
                {idx + 1}. <BidiText text={les.title} />
              </button>
            ))}
          </div>
        )}

        <div className="lesson-top-bar">
          <div className="lesson-title-group">
            {(currentLesson.ruleNameEn || currentLesson.ruleNameAr) && (
              <div id="ruleIdentityBar" className="rule-identity-bar">
                <span className="rule-id-pill">
                  <span>📘 القاعدة:</span>
                  <strong className="en-text">{currentLesson.ruleNameEn}</strong>
                  {currentLesson.ruleNameAr && (
                    <>
                      <span style={{ opacity: 0.55 }}>•</span>
                      <span>{currentLesson.ruleNameAr}</span>
                    </>
                  )}
                  <button
                    type="button"
                    className="mini-speak-btn"
                    onClick={() => onSpeak(currentLesson.ruleNameEn || currentLesson.title)}
                    title="استمع لاسم القاعدة"
                    aria-label="استمع لاسم القاعدة"
                  >
                    🔊
                  </button>
                </span>

                {currentLesson.signalWords.length > 0 && (
                  <div className="signal-words-wrap">
                    <span style={{ fontSize: '0.76rem', color: '#fde68a', fontWeight: 700 }}>
                      🔑 كلمات مفتاحية:
                    </span>
                    {currentLesson.signalWords.map((w, i) => (
                      <span key={i} className="signal-chip en-text">
                        {w}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            <h2>
              <BidiText text={currentLesson.title} />
            </h2>
            {currentLesson.subtitle && (
              <p className="focal-question-box">
                <BidiText text={currentLesson.subtitle} />
              </p>
            )}
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-sky"
              id="projectorModeBtn"
              onClick={onToggleProjector}
            >
              {projectorMode ? '🔙 إنهاء وضع السبورة' : '🖥️ وضع السبورة'}
            </button>
            <button
              type="button"
              className="btn"
              id="toggleAllViewBtn"
              onClick={onToggleShowAll}
            >
              {showAllSlides ? '📑 العودة لوضع الشرائح' : '👁️ عرض كل الشرائح معاً'}
            </button>
            <button type="button" className="btn" onClick={onSaveLesson}>
              💾 حفظ في مكتبتي
            </button>
          </div>
        </div>

        {showLegend && (
          <div className="legend-bar" id="legendBar">
            <span className="legend-title">🎨 دليل الألوان البصري:</span>
            <span className="legend-item leg-subj">🟦 الفاعل</span>
            <span className="legend-item leg-aux">🟨 ربط / زمن</span>
            <span className="legend-item leg-verb">🟩 الفعل الأساسي</span>
            <span className="legend-item leg-obj">🟪 الوصف / المفعول</span>
            <span className="legend-item leg-prep">🟥 إضافة / زمان</span>
          </div>
        )}

        <div className="slide-nav-tabs" id="slideTabs" role="tablist">
          {SLIDE_DEFS.map((s, idx) => {
            if (idx === 4 && !hasQuiz) return null;
            const badgeExtra = idx === 4 && hasQuiz ? ` (${currentLesson.quiz.length})` : '';
            const isActive = !showAllSlides && currentSlide === idx;
            return (
              <button
                key={s.title}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`slide-tab ${isActive ? 'active' : ''}`}
                onClick={() => onChangeSlide(idx)}
              >
                <span className="slide-num">{idx + 1}</span>
                <span>
                  {s.icon} {s.title}
                  {badgeExtra}
                </span>
              </button>
            );
          })}
        </div>

        <div className="slide-stage" id="slideStage">
          {showAllSlides ? (
            <>
              <details open className="stage-collapsible">
                <summary>
                  <span>1. الفكرة الأساسية والقاعدة الذهبية</span>
                  <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>اضغط للطيّ / الفتح</span>
                </summary>
                {renderSlide0Essence()}
              </details>
              <details open className="stage-collapsible">
                <summary>
                  <span>2. التشجير البصري للقاعدة</span>
                  <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>اضغط للطيّ / الفتح</span>
                </summary>
                {renderSlide1Tree()}
              </details>
              <details open className="stage-collapsible">
                <summary>
                  <span>3. تحليل الجملة بالأسهم</span>
                  <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>اضغط للطيّ / الفتح</span>
                </summary>
                {renderSlide2Anatomy()}
              </details>
              <details open className="stage-collapsible">
                <summary>
                  <span>4. أمثلة تطبيقية وأخطاء شائعة</span>
                  <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>اضغط للطيّ / الفتح</span>
                </summary>
                {renderSlide3ExamplesAndMistakes()}
              </details>
              <details open className="stage-collapsible">
                <summary>
                  <span>5. اختبار الفهم التفاعلي</span>
                  <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>اضغط للطيّ / الفتح</span>
                </summary>
                {hasQuiz ? renderSlide4Quiz() : renderFollowupStudio()}
              </details>
            </>
          ) : (
            <>
              {currentSlide === 0 && renderSlide0Essence()}
              {currentSlide === 1 && renderSlide1Tree()}
              {currentSlide === 2 && renderSlide2Anatomy()}
              {currentSlide === 3 && renderSlide3ExamplesAndMistakes()}
              {currentSlide === 4 && renderSlide4Quiz()}
            </>
          )}
        </div>

        {!showAllSlides && (
          <div className="slide-footer-controls" id="slideFooter">
            <button
              type="button"
              className="btn"
              disabled={currentSlide === 0}
              onClick={() => onChangeSlide(Math.max(0, currentSlide - 1))}
            >
              ➡️ الشريحة السابقة
            </button>

            <span
              className="ar-badge-font"
              style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', fontWeight: 700 }}
            >
              {currentSlide < 3
                ? `شريحة الشرح ${currentSlide + 1} من 4`
                : currentSlide === 3
                  ? 'نهاية الشرح البصري (4 من 4)'
                  : `اختبار الفهم (${currentLesson.quiz.length} أسئلة)`}
            </span>

            <div>
              {currentSlide < 3 ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onChangeSlide(Math.min(maxSlideIdx, currentSlide + 1))}
                >
                  الشريحة التالية ⬅️
                </button>
              ) : currentSlide === 3 && hasQuiz ? (
                <button
                  type="button"
                  className="btn btn-amber"
                  onClick={() => onChangeSlide(4)}
                >
                  🏆 الانتقال للاختبار السريع
                </button>
              ) : (
                <button type="button" className="btn btn-primary" onClick={onOpenCurtain}>
                  ✨ شرح قاعدة جديدة
                </button>
              )}
            </div>
          </div>
        )}
      </main>

      {showCornerExtraBtn && (
        <button
          type="button"
          id="extraNotesCornerBtn"
          onClick={onOpenExtraNotes}
          style={{
            position: 'fixed',
            bottom: '22px',
            right: '22px',
            zIndex: 1200,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '11px 16px',
            borderRadius: '999px',
            background: 'linear-gradient(135deg,#0284c7,#0ea5e9)',
            color: '#fff',
            border: '1px solid #7dd3fc',
            boxShadow: '0 10px 28px rgba(2,132,199,0.45)',
            fontFamily: 'var(--font-ar-badge)',
            fontWeight: 600,
            fontSize: '0.9rem',
            cursor: 'pointer',
          }}
        >
          <span>📖 الشرح الإضافي</span>
          <span
            style={{
              background: 'rgba(0,0,0,0.28)',
              padding: '1px 8px',
              borderRadius: '999px',
              fontSize: '0.8rem',
            }}
          >
            {extraNotes.length}
          </span>
        </button>
      )}

      {extraNotesOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="الشرح الإضافي والتساؤلات التابعة"
          onClick={e => {
            if (e.target === e.currentTarget) onCloseExtraNotes();
          }}
        >
          <div className="modal-card" style={{ maxWidth: '740px' }}>
            <div className="modal-head">
              <h3 className="ar-badge-font" style={{ color: '#fff', fontSize: '1.12rem' }}>
                📖 الشرح الإضافي والتساؤلات التابعة لنفس القاعدة
              </h3>
              <button
                type="button"
                className="btn"
                style={{ padding: '4px 10px' }}
                onClick={onCloseExtraNotes}
                aria-label="إغلاق الشرح الإضافي"
              >
                ✕
              </button>
            </div>
            <div className="modal-body">
              {extraNotes.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                  تم تفعيل نافذة الشرح الإضافي. اختر <strong>«لم أفهم / أريد شرحاً أبسط»</strong> أو{' '}
                  <strong>«سؤال تابع...»</strong> وألصق كود JSON ليُعرض هنا مباشرة.
                </p>
              ) : (
                extraNotes.map((n, i) => {
                  const hasStructured = Boolean(
                    n.directVerdict || n.keyDifference || n.quickTest
                  );
                  return (
                    <div className="extra-note-card" key={i}>
                      <h5
                        className="ar-badge-font"
                        style={{ color: '#7dd3fc', fontSize: '1rem', marginBottom: '8px' }}
                      >
                        📌 {i + 1}. <BidiText text={n.title} />
                      </h5>
                      {hasStructured ? (
                        <div className="followup-structured-grid">
                          {n.directVerdict && (
                            <div className="followup-mini-card verdict">
                              <span
                                className="ar-badge-font"
                                style={{
                                  fontSize: '0.84rem',
                                  fontWeight: 700,
                                  display: 'block',
                                  marginBottom: '4px',
                                  color: '#6ee7b7',
                                }}
                              >
                                🎯 الحكم المباشر
                              </span>
                              <p style={{ fontSize: '0.95rem' }}>
                                <BidiText text={n.directVerdict} />
                              </p>
                            </div>
                          )}
                          {n.keyDifference && (
                            <div className="followup-mini-card diff">
                              <span
                                className="ar-badge-font"
                                style={{
                                  fontSize: '0.84rem',
                                  fontWeight: 700,
                                  display: 'block',
                                  marginBottom: '4px',
                                  color: '#7dd3fc',
                                }}
                              >
                                ⚖️ الفرق الجوهري / التشبيه
                              </span>
                              <p style={{ fontSize: '0.95rem' }}>
                                <BidiText text={n.keyDifference} />
                              </p>
                            </div>
                          )}
                          {n.quickTest && (
                            <div className="followup-mini-card test">
                              <span
                                className="ar-badge-font"
                                style={{
                                  fontSize: '0.84rem',
                                  fontWeight: 700,
                                  display: 'block',
                                  marginBottom: '4px',
                                  color: '#fde68a',
                                }}
                              >
                                ⚡ قاعدة التمييز السريع
                              </span>
                              <p style={{ fontSize: '0.95rem' }}>
                                <BidiText text={n.quickTest} />
                              </p>
                            </div>
                          )}
                        </div>
                      ) : (
                        <p style={{ fontSize: '0.98rem' }}>
                          <BidiText text={n.explanation} />
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
