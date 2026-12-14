import React from 'react';
import type { GrammarLesson } from '../types/grammar';
import { BidiText } from './BidiText';

interface LibraryModalProps {
  isOpen: boolean;
  lessons: GrammarLesson[];
  onClose: () => void;
  onLoadLesson: (index: number) => void;
  onDeleteLesson: (index: number) => void;
}

export const LibraryModal: React.FC<LibraryModalProps> = ({
  isOpen,
  lessons,
  onClose,
  onLoadLesson,
  onDeleteLesson,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      id="libraryModal"
      role="dialog"
      aria-modal="true"
      aria-label="مكتبة القواعد والمعضلات المحفوظة محلياً"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-head">
          <h3 className="ar-badge-font" style={{ color: '#fff', fontSize: '1.15rem', fontWeight: 700 }}>
            📚 مكتبة القواعد والمعضلات المحفوظة محلياً
          </h3>
          <button
            type="button"
            className="btn"
            style={{ padding: '4px 10px' }}
            onClick={onClose}
            aria-label="إغلاق المكتبة"
          >
            ✕
          </button>
        </div>

        <div className="modal-body" id="libraryListContainer">
          {lessons.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '20px' }}>
              مكتبتك فارغة حالياً. احفظ أي قاعدة تشرحها لتجدها هنا دائماً!
            </p>
          ) : (
            lessons.map((item, idx) => (
              <div className="saved-item-card" key={`${item.id}-${idx}`}>
                <div>
                  {(item.ruleNameEn || item.ruleNameAr) && (
                    <div style={{ fontSize: '0.78rem', color: '#7dd3fc', marginBottom: '2px' }}>
                      📘 <span className="en-text">{item.ruleNameEn}</span>
                      {item.ruleNameAr ? ` • ${item.ruleNameAr}` : ''}
                    </div>
                  )}
                  <div style={{ fontWeight: 800, color: '#fff', fontSize: '1rem' }}>
                    <BidiText text={item.title} />
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    تاريخ الحفظ: {item.savedAt || 'محفوظ محلياً'} • الأسئلة: {(item.quiz || []).length}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ padding: '5px 12px', fontSize: '0.84rem' }}
                    onClick={() => onLoadLesson(idx)}
                  >
                    فتح
                  </button>
                  <button
                    type="button"
                    className="btn"
                    style={{ padding: '5px 10px', fontSize: '0.84rem', color: '#fca5a5' }}
                    onClick={() => onDeleteLesson(idx)}
                    aria-label={`حذف ${item.title}`}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
