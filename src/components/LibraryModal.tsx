import React from 'react';
import type { SavedLibraryItem } from '../types/grammar';
import { BidiText } from './BidiText';

interface LibraryModalProps {
  isOpen: boolean;
  lessons: SavedLibraryItem[];
  onClose: () => void;
  onLoadLesson: (index: number) => void;
  onLoadImageLesson: (index: number) => void;
  onDeleteLesson: (index: number) => void;
}

export const LibraryModal: React.FC<LibraryModalProps> = ({
  isOpen,
  lessons,
  onClose,
  onLoadLesson,
  onLoadImageLesson,
  onDeleteLesson,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      id="libraryModal"
      role="dialog"
      aria-modal="true"
      aria-label="مكتبة القواعد وصفحات الكتاب المحفوظة"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-head">
          <h3 className="ar-badge-font" style={{ color: '#fff', fontSize: '1.15rem', fontWeight: 700 }}>
            📚 مكتبة القواعد وصفحات الكتاب المحفوظة محلياً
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
              مكتبتك فارغة حالياً. احفظ أي قاعدة أو صفحة كتاب تشرحها لتجدها هنا دائماً!
            </p>
          ) : (
            lessons.map((item, idx) => {
              const isImage = item.type === 'image_lesson';
              return (
                <div className="saved-item-card" key={`${item.id}-${idx}`}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    {isImage && (item as any).imageUrl && (
                      <img
                        src={(item as any).imageUrl}
                        alt=""
                        style={{
                          width: '48px',
                          height: '56px',
                          objectFit: 'cover',
                          borderRadius: '8px',
                          border: '1px solid rgba(52, 211, 153, 0.4)',
                        }}
                      />
                    )}
                    <div>
                      <div style={{ fontSize: '0.78rem', color: isImage ? '#38bdf8' : '#7dd3fc', marginBottom: '2px' }}>
                        {isImage ? '🖼️ صفحة كتاب وتمارين' : '📐 قاعدة نحوية وتأسيس'}
                        {isImage && (item as any).imageName ? ` • ${(item as any).imageName}` : ''}
                        {!isImage && (item as any).ruleNameEn ? ` • ${(item as any).ruleNameEn}` : ''}
                      </div>
                      <div style={{ fontWeight: 800, color: '#fff', fontSize: '1rem' }}>
                        <BidiText text={item.title} />
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        تاريخ الحفظ: {item.savedAt || 'محفوظ محلياً'}
                        {isImage
                          ? ` • الأجزاء: ${((item as any).imageLesson?.sections || []).length}`
                          : ` • الأسئلة: ${((item as any).quiz || []).length}`}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ padding: '5px 12px', fontSize: '0.84rem' }}
                      onClick={() => (isImage ? onLoadImageLesson(idx) : onLoadLesson(idx))}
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
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
