import React from 'react';
import type { RoomView } from '../types/grammar';

interface AppHeaderProps {
  activeRoom: RoomView;
  onSelectRoom: (room: RoomView) => void;
  voices: SpeechSynthesisVoice[];
  selectedVoiceIdx: number;
  onSelectVoice: (idx: number) => void;
  speechRate: number;
  onToggleSpeechRate: () => void;
  onPlayVoiceSample: () => void;
  savedCount: number;
  onOpenLibrary: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  activeRoom,
  onSelectRoom,
  voices,
  selectedVoiceIdx,
  onSelectVoice,
  speechRate,
  onToggleSpeechRate,
  onPlayVoiceSample,
  savedCount,
  onOpenLibrary,
}) => {
  return (
    <header className="app-header">
      <button
        type="button"
        className="brand-area"
        onClick={() => onSelectRoom('portal')}
        title="العودة إلى البوابة الرئيسية"
      >
        <div className="brand-icon" aria-hidden="true">
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#34d399"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="14" rx="3" />
            <path d="M7 9h6" />
            <path d="M7 13h10" />
            <path d="M9 21h6" />
            <path d="M12 18v3" />
          </svg>
        </div>
        <div className="brand-title">
          <h1>غرفة القواعد</h1>
          <p>السبورة البصرية المركّزة لتفكيك القواعد</p>
        </div>
      </button>

      <div className="header-controls">
        <nav className="room-switcher-bar" aria-label="التنقل بين الغرف">
          <button
            type="button"
            className={`room-switch-btn ${activeRoom === 'portal' ? 'active' : ''}`}
            onClick={() => onSelectRoom('portal')}
            aria-current={activeRoom === 'portal' ? 'page' : undefined}
          >
            🏛️ البوابة
          </button>
          <button
            type="button"
            className={`room-switch-btn ${activeRoom === 'grammar' ? 'active' : ''}`}
            onClick={() => onSelectRoom('grammar')}
            aria-current={activeRoom === 'grammar' ? 'page' : undefined}
          >
            🧩 غرفة القواعد
          </button>
          <button
            type="button"
            className={`room-switch-btn ${activeRoom === 'image' ? 'active' : ''}`}
            onClick={() => onSelectRoom('image')}
            aria-current={activeRoom === 'image' ? 'page' : undefined}
          >
            🖼️ صورة وقاعدة
          </button>
        </nav>

        <div
          className="voice-control-box"
          title="اختر صوت النطق الإنجليزي من متصفحك وجرّب عينته"
        >
          <label htmlFor="voiceSelect">🔊 الصوت:</label>
          <select
            id="voiceSelect"
            className="voice-select"
            value={selectedVoiceIdx}
            onChange={e => onSelectVoice(Number(e.target.value))}
          >
            {voices.length === 0 ? (
              <option value={0}>Default Browser Voice</option>
            ) : (
              voices.map((v, idx) => (
                <option key={`${v.name}-${idx}`} value={idx}>
                  {v.name} ({v.lang})
                </option>
              ))
            )}
          </select>
          <button
            type="button"
            id="speedBtn"
            className="speed-btn"
            onClick={onToggleSpeechRate}
            title="تبديل سرعة النطق"
          >
            {speechRate === 1 ? '1.0x' : `${speechRate}x`}
          </button>
          <button
            type="button"
            className="sample-voice-btn"
            onClick={onPlayVoiceSample}
            title="استماع لعينة صوتية"
          >
            🎧 عينة
          </button>
        </div>

        <button type="button" className="btn" onClick={onOpenLibrary}>
          📚 مكتبتي (<span id="savedCountBadge">{savedCount}</span>)
        </button>

        <a
          href="https://naifwork.github.io/Elap/"
          className="btn btn-sky"
          style={{ textDecoration: 'none' }}
          title="العودة إلى معمل اللغة الإنجليزية التفاعلي"
        >
          🏠 المعمل الرئيسي
        </a>
      </div>
    </header>
  );
};
