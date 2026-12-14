import React from 'react';
import type { ExplanationDepth, ExplanationMode } from '../types/grammar';

interface GrammarStudioCurtainProps {
  isOpen: boolean;
  onToggleOpen: () => void;
  selectedMode: ExplanationMode;
  onSelectMode: (mode: ExplanationMode) => void;
  selectedDepth: ExplanationDepth;
  onSelectDepth: (depth: ExplanationDepth) => void;
  topicInput: string;
  onChangeTopicInput: (val: string) => void;
  jsonInput: string;
  onChangeJsonInput: (val: string) => void;
  jsonError: string | null;
  onCopyPrompt: () => void;
  onParseJson: () => void;
  onSelectPreset: (mode: ExplanationMode, text: string) => void;
}

const PRESETS: Array<{ label: string; mode: ExplanationMode; text: string }> = [
  {
    label: 'معضلة is مع الاسم والفعل',
    mode: 'dilemma',
    text: 'ليش نقول Mohammed is a teacher بدون فعل، ونقول Mohammed is drinking water بفعلين؟',
  },
  {
    label: 'لغز حرف s',
    mode: 'dilemma',
    text: 'ليش نضيف s للفعل مع He و She في المضارع ولا نضيفها مع I و They؟',
  },
  {
    label: 'Present Perfect',
    mode: 'rule',
    text: 'المضارع التام Present Perfect والفرق بين since و for',
  },
  {
    label: 'أدوات التعريف a/an/the',
    mode: 'dilemma',
    text: 'متى أستخدم a و an و the ومتى أترك الكلمة بدون أداة؟',
  },
];

export const GrammarStudioCurtain: React.FC<GrammarStudioCurtainProps> = ({
  isOpen,
  onToggleOpen,
  selectedMode,
  onSelectMode,
  selectedDepth,
  onSelectDepth,
  topicInput,
  onChangeTopicInput,
  jsonInput,
  onChangeJsonInput,
  jsonError,
  onCopyPrompt,
  onParseJson,
  onSelectPreset,
}) => {
  return (
    <section id="aiCurtain" className={`curtain-wrapper ${isOpen ? 'open' : ''}`}>
      <button
        type="button"
        className="curtain-header"
        onClick={onToggleOpen}
        aria-expanded={isOpen}
      >
        <div className="curtain-header-title">
          <span>✨ استوديو توليد القواعد والمعضلات بالذكاء الاصطناعي</span>
          <span
            id="curtainHintBadge"
            className="ar-badge-font"
            style={{
              fontSize: '0.8rem',
              background: 'rgba(16,185,129,0.2)',
              padding: '2px 11px',
              borderRadius: '99px',
              color: '#a7f3d0',
            }}
          >
            {isOpen
              ? 'اضغط لطي الستارة والتركيز على السبورة'
              : 'اضغط لفتح الستارة وشرح قاعدة أو معضلة جديدة'}
          </span>
        </div>
        <span id="curtainArrow" style={{ fontSize: '1.1rem', color: 'var(--emerald-light)' }}>
          {isOpen ? '▲' : '▼'}
        </span>
      </button>

      {isOpen && (
        <div className="curtain-body">
          <div className="studio-grid">
            <div className="studio-box">
              <span className="studio-step-badge">الخطوة 1: حدد طلبك وانسخ البرومبت</span>

              <div id="explanationModeSection">
                <span
                  style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    color: 'var(--text-secondary)',
                    marginBottom: '6px',
                  }}
                >
                  نوع الشرح المطلوب:
                </span>
                <div className="mode-pills" role="group" aria-label="نوع الشرح المطلوب">
                  <button
                    type="button"
                    className={`pill-option ${selectedMode === 'dilemma' ? 'active' : ''}`}
                    onClick={() => onSelectMode('dilemma')}
                  >
                    🧠 حل معضلة / ليش كذا؟
                  </button>
                  <button
                    type="button"
                    className={`pill-option ${selectedMode === 'rule' ? 'active' : ''}`}
                    onClick={() => onSelectMode('rule')}
                  >
                    📐 شرح قاعدة متكاملة
                  </button>
                </div>
              </div>

              <div>
                <span
                  style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    color: 'var(--text-secondary)',
                    marginBottom: '6px',
                  }}
                >
                  مستوى التفصيل:
                </span>
                <div className="depth-pills" role="group" aria-label="مستوى التفصيل">
                  <button
                    type="button"
                    className={`pill-option ${selectedDepth === 'zero' ? 'active' : ''}`}
                    onClick={() => onSelectDepth('zero')}
                  >
                    🌱 من الصفر (مبسط جداً)
                  </button>
                  <button
                    type="button"
                    className={`pill-option ${selectedDepth === 'medium' ? 'active' : ''}`}
                    onClick={() => onSelectDepth('medium')}
                  >
                    🌿 متوسط ومتوازن
                  </button>
                  <button
                    type="button"
                    className={`pill-option ${selectedDepth === 'deep' ? 'active' : ''}`}
                    onClick={() => onSelectDepth('deep')}
                  >
                    🌳 متعمق وشامل
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="topicInput"
                  style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    color: 'var(--text-secondary)',
                    marginBottom: '6px',
                  }}
                >
                  اكتب سؤالك، معضلتك، أو اسم القاعدة:
                </label>
                <input
                  type="text"
                  id="topicInput"
                  style={{ width: '100%' }}
                  value={topicInput}
                  onChange={e => onChangeTopicInput(e.target.value)}
                  placeholder="مثال: ليش Mohammed is a teacher مافيها فعل، بينما Mohammed is drinking فيها فعلين؟"
                />
              </div>

              <div className="presets-row">
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>أمثلة سريعة:</span>
                {PRESETS.map(p => (
                  <button
                    key={p.label}
                    type="button"
                    className="preset-chip"
                    onClick={() => onSelectPreset(p.mode, p.text)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="btn btn-amber"
                style={{ justifyContent: 'center', marginTop: '4px' }}
                onClick={onCopyPrompt}
              >
                📋 نسخ البرومبت الهندسي للذكاء الاصطناعي
              </button>
            </div>

            <div className="studio-box">
              <span className="studio-step-badge">
                الخطوة 2: الصق كود JSON القادم من الذكاء الاصطناعي
              </span>
              <textarea
                id="jsonInput"
                className="json-textarea"
                aria-label="صندوق لصق كود JSON"
                value={jsonInput}
                onChange={e => onChangeJsonInput(e.target.value)}
                placeholder='الصق رد الذكاء الاصطناعي هنا مباشرة (حتى لو كان معه كلام زائد أو علامات ```json، سيقوم النظام بتنظيفه واستخراجه تلقائياً)...'
              />
              {jsonError && (
                <div className="error-inline-banner" role="alert">
                  ⚠️ {jsonError}
                </div>
              )}
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={onParseJson}
                >
                  🚀 اعرض الشرح البصري الآن
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => onChangeJsonInput('')}
                  title="مسح الصندوق"
                >
                  🗑️ مسح
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
