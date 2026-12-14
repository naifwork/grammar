import { useCallback, useEffect, useRef, useState } from 'react';
import { AppHeader } from './components/AppHeader';
import { EntryPortal } from './components/EntryPortal';
import { GrammarBoard } from './components/GrammarBoard';
import { GrammarStudioCurtain } from './components/GrammarStudioCurtain';
import { ImageRuleRoom } from './components/ImageRuleRoom';
import { LibraryModal } from './components/LibraryModal';
import type {
  ExplanationDepth,
  ExplanationMode,
  FollowupPayload,
  GrammarLesson,
  ImageRuleLesson,
  RoomView,
  SavedImageLesson,
  SavedLibraryItem,
} from './types/grammar';
import {
  DEFAULT_LESSON,
  STORAGE_KEY,
  buildGrammarPrompt,
  compressImageToDataUrl,
  extractAndCleanJson,
  normalizeLessonData,
} from './utils/grammarEngine';
import {
  SPEECH_RATES,
  copyTextToClipboard,
  getEnglishVoices,
  pickDefaultVoiceIndex,
  speakEnglishText,
} from './utils/speech';

function getInitialRoom(): RoomView {
  if (typeof window === 'undefined') return 'portal';
  const params = new URLSearchParams(window.location.search);
  const roomParam = params.get('room');
  if (roomParam === 'grammar' || params.get('autostart') === '1') return 'grammar';
  if (roomParam === 'image') return 'image';
  return 'portal';
}

function readSavedLessons(): SavedLibraryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeRoom, setActiveRoom] = useState<RoomView>(getInitialRoom);

  // Speech state
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceIdx, setSelectedVoiceIdx] = useState<number>(0);
  const [speechRateIdx, setSpeechRateIdx] = useState<number>(0);
  const speechRate = SPEECH_RATES[speechRateIdx];

  // Toast state
  const [toastMsg, setToastMsg] = useState<string>('');
  const [toastVisible, setToastVisible] = useState<boolean>(false);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 3200);
  }, []);

  // Load browser speech synthesis voices
  useEffect(() => {
    const syncVoices = () => {
      const list = getEnglishVoices();
      setVoices(list);
      setSelectedVoiceIdx(prev => (list[prev] ? prev : pickDefaultVoiceIndex(list)));
    };
    syncVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = syncVoices;
    }
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  const speakEnglish = useCallback(
    (text: string) => {
      speakEnglishText(text, {
        voice: voices[selectedVoiceIdx],
        rate: speechRate,
        onUnsupported: () => showToast('متصفحك لا يدعم النطق الصوتي.'),
      });
    },
    [voices, selectedVoiceIdx, speechRate, showToast]
  );

  const handleToggleSpeechRate = useCallback(() => {
    setSpeechRateIdx(prev => {
      const next = (prev + 1) % SPEECH_RATES.length;
      showToast(`سرعة النطق: ${SPEECH_RATES[next]}x`);
      return next;
    });
  }, [showToast]);

  const handlePlayVoiceSample = useCallback(() => {
    speakEnglish("Welcome to the Grammar Room! Let's master English step by step.");
    showToast('🎧 جاري تشغيل العينة الصوتية...');
  }, [speakEnglish, showToast]);

  const handleCopyText = useCallback(
    async (text: string, successMsg: string) => {
      const ok = await copyTextToClipboard(text);
      showToast(ok ? successMsg : 'تعذر النسخ التلقائي للحافظة.');
    },
    [showToast]
  );

  // Saved Library State
  const [savedLessons, setSavedLessons] = useState<SavedLibraryItem[]>(readSavedLessons);
  const [libraryOpen, setLibraryOpen] = useState<boolean>(false);
  const [initialLoadedImageLesson, setInitialLoadedImageLesson] = useState<{
    imageUrl: string;
    imageName: string;
    lesson: ImageRuleLesson;
  } | null>(null);

  // Room 1: Grammar Room State
  const [curtainOpen, setCurtainOpen] = useState<boolean>(false);
  const [selectedMode, setSelectedMode] = useState<ExplanationMode>('dilemma');
  const [selectedDepth, setSelectedDepth] = useState<ExplanationDepth>('zero');
  const [topicInput, setTopicInput] = useState<string>('');
  const [grammarJsonInput, setGrammarJsonInput] = useState<string>('');
  const [grammarJsonError, setGrammarJsonError] = useState<string | null>(null);

  const [lessonBundle, setLessonBundle] = useState<GrammarLesson[]>([DEFAULT_LESSON]);
  const [activeLessonIdx, setActiveLessonIdx] = useState<number>(0);
  const currentLesson = lessonBundle[activeLessonIdx] || DEFAULT_LESSON;

  const [currentSlide, setCurrentSlide] = useState<number>(0);
  const [showAllSlides, setShowAllSlides] = useState<boolean>(false);
  const [projectorMode, setProjectorMode] = useState<boolean>(false);
  const [extraPopupUnlocked, setExtraPopupUnlocked] = useState<boolean>(false);
  const [extraNotesOpen, setExtraNotesOpen] = useState<boolean>(false);

  // Sync projector-mode body class & ESC shortcut
  useEffect(() => {
    document.body.classList.toggle('projector-mode', projectorMode && activeRoom === 'grammar');
    return () => {
      document.body.classList.remove('projector-mode');
    };
  }, [projectorMode, activeRoom]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && projectorMode) {
        setProjectorMode(false);
        showToast('تمت العودة للوضع الكامل.');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [projectorMode, showToast]);

  const handleSelectRoom = (room: RoomView) => {
    if (room !== 'grammar' && projectorMode) {
      setProjectorMode(false);
    }
    setActiveRoom(room);
  };

  const handleApplyFollowup = useCallback(
    (payload: FollowupPayload) => {
      setLessonBundle(prev =>
        prev.map((les, idx) => {
          if (idx !== activeLessonIdx) return les;
          const updated: GrammarLesson = {
            ...les,
            quiz:
              Array.isArray(payload.quiz) && payload.quiz.length
                ? [...(les.quiz || []), ...payload.quiz]
                : les.quiz,
            examples:
              Array.isArray(payload.extraExamples) && payload.extraExamples.length
                ? [...(les.examples || []), ...payload.extraExamples]
                : les.examples,
            extraNotes: [...(les.extraNotes || [])],
          };
          if (
            payload.directVerdict ||
            payload.keyDifference ||
            payload.quickTest ||
            payload.explanation
          ) {
            updated.extraNotes.push({
              title: payload.noteTitle || 'إضافة وتوضيح تابع للقاعدة',
              directVerdict: payload.directVerdict || '',
              keyDifference: payload.keyDifference || '',
              quickTest: payload.quickTest || '',
              explanation: payload.explanation || '',
            });
          }
          return updated;
        })
      );
      if (
        payload.directVerdict ||
        payload.keyDifference ||
        payload.quickTest ||
        payload.explanation
      ) {
        setExtraPopupUnlocked(true);
        setExtraNotesOpen(true);
      }
      showToast('✅ تم إضافة الشرح المركّز لنفس القاعدة بنجاح!');
    },
    [activeLessonIdx, showToast]
  );

  const handleCopyGrammarPrompt = () => {
    const prompt = buildGrammarPrompt({
      topicInput,
      selectedMode,
      selectedDepth,
    });
    handleCopyText(
      prompt,
      '✅ تم نسخ البرومبت! الصقه في ChatGPT أو Gemini ثم الصق كود JSON هنا.'
    );
  };

  const handleParseGrammarJson = () => {
    setGrammarJsonError(null);
    try {
      const parsed = extractAndCleanJson<Record<string, unknown>>(grammarJsonInput);
      if (parsed.followupType) {
        handleApplyFollowup(parsed as unknown as FollowupPayload);
        setGrammarJsonInput('');
        return;
      }

      const rawLessons =
        Array.isArray(parsed.lessons) && parsed.lessons.length > 0
          ? (parsed.lessons as Array<Record<string, unknown>>)
          : [parsed];
      const normalized = rawLessons.map(item => normalizeLessonData(item, selectedMode));

      setLessonBundle(normalized);
      setActiveLessonIdx(0);
      setCurrentSlide(0);
      setShowAllSlides(false);
      setCurtainOpen(false);
      const countMsg =
        normalized.length > 1 ? ` (${normalized.length} قواعد منفصلة للتركيز)` : '';
      showToast(`🎉 تم بناء السبورة البصرية بنجاح${countMsg}!`);
    } catch (err) {
      setGrammarJsonError(err instanceof Error ? err.message : 'تعذر قراءة كود JSON.');
    }
  };

  const handleSaveCurrentLesson = () => {
    const entry: GrammarLesson = {
      ...currentLesson,
      savedAt: new Date().toLocaleDateString('ar-SA'),
    };
    const next = [...savedLessons];
    const existingIdx = next.findIndex(item => item.title === currentLesson.title);
    if (existingIdx > -1) next[existingIdx] = entry;
    else next.unshift(entry);
    setSavedLessons(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
    showToast('💾 تم حفظ الشرح مع كافة إضافاته في مكتبتك!');
  };

  const handleLoadSavedLesson = (idx: number) => {
    const item = savedLessons[idx];
    if (!item || item.type === 'image_lesson') return;
    const normalized = normalizeLessonData(item as unknown as Record<string, unknown>);
    setLessonBundle([normalized]);
    setActiveLessonIdx(0);
    setCurrentSlide(0);
    setShowAllSlides(false);
    setCurtainOpen(false);
    setLibraryOpen(false);
    setActiveRoom('grammar');
    showToast('📖 تم تحميل القاعدة من مكتبتك!');
  };

  const handleSaveImageLesson = async (
    lesson: ImageRuleLesson,
    rawImageUrl: string,
    imageName: string
  ) => {
    showToast('⏳ جاري ضغط الصورة وحفظ الدرس في المكتبة...');
    const compressedUrl = await compressImageToDataUrl(rawImageUrl, 1100, 0.8);
    const entry: SavedImageLesson = {
      type: 'image_lesson',
      id: `img-lesson-${Date.now()}`,
      title: lesson.title || imageName,
      imageName,
      imageUrl: compressedUrl,
      imageLesson: lesson,
      savedAt: new Date().toLocaleDateString('ar-SA'),
    };
    const next = [entry, ...savedLessons.filter(it => it.title !== entry.title)];
    setSavedLessons(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota error
    }
    showToast('💾 تم حفظ صفحة الكتاب والشرح التفاعلي في مكتبتك!');
  };

  const handleLoadSavedImageLesson = (idx: number) => {
    const item = savedLessons[idx];
    if (!item || item.type !== 'image_lesson') return;
    setInitialLoadedImageLesson({
      imageUrl: item.imageUrl,
      imageName: item.imageName,
      lesson: item.imageLesson,
    });
    setLibraryOpen(false);
    setActiveRoom('image');
    showToast('📖 تم تحميل صفحة الكتاب من مكتبتك!');
  };

  const handleDeleteSavedLesson = (idx: number) => {
    const next = savedLessons.filter((_, i) => i !== idx);
    setSavedLessons(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
    showToast('تم حذف الدرس من المكتبة.');
  };

  // Bridge from Room 2 ("غرفة صورة وقاعدة") directly into Room 1 ("غرفة القواعد")
  const handleStudyParentRule = (parentRuleName: string) => {
    setActiveRoom('grammar');
    setSelectedMode('rule');
    setSelectedDepth('zero');
    setTopicInput(parentRuleName);
    setCurtainOpen(true);
    setProjectorMode(false);
    showToast(`📐 تم نقلك لغرفة القواعد وتجهيز قاعدة "${parentRuleName}" من الصفر!`);
    window.setTimeout(() => {
      const inputEl = document.getElementById('topicInput') as HTMLInputElement | null;
      inputEl?.focus();
    }, 60);
  };

  return (
    <div className="container">
      <AppHeader
        activeRoom={activeRoom}
        onSelectRoom={handleSelectRoom}
        voices={voices}
        selectedVoiceIdx={selectedVoiceIdx}
        onSelectVoice={setSelectedVoiceIdx}
        speechRate={speechRate}
        onToggleSpeechRate={handleToggleSpeechRate}
        onPlayVoiceSample={handlePlayVoiceSample}
        savedCount={savedLessons.length}
        onOpenLibrary={() => setLibraryOpen(true)}
      />

      {activeRoom === 'portal' && (
        <EntryPortal
          onEnterGrammarRoom={() => handleSelectRoom('grammar')}
          onEnterImageRoom={() => handleSelectRoom('image')}
        />
      )}

      {activeRoom === 'grammar' && (
        <>
          <GrammarStudioCurtain
            isOpen={curtainOpen}
            onToggleOpen={() => setCurtainOpen(prev => !prev)}
            selectedMode={selectedMode}
            onSelectMode={setSelectedMode}
            selectedDepth={selectedDepth}
            onSelectDepth={setSelectedDepth}
            topicInput={topicInput}
            onChangeTopicInput={setTopicInput}
            jsonInput={grammarJsonInput}
            onChangeJsonInput={val => {
              setGrammarJsonInput(val);
              if (grammarJsonError) setGrammarJsonError(null);
            }}
            jsonError={grammarJsonError}
            onCopyPrompt={handleCopyGrammarPrompt}
            onParseJson={handleParseGrammarJson}
            onSelectPreset={(mode, text) => {
              setSelectedMode(mode);
              setTopicInput(text);
              showToast('تم تعبئة المثال! اضغط الآن على نسخ البرومبت.');
            }}
          />

          <GrammarBoard
            lessonBundle={lessonBundle}
            activeLessonIdx={activeLessonIdx}
            onSwitchBundledLesson={idx => {
              setActiveLessonIdx(idx);
              setCurrentSlide(0);
            }}
            currentLesson={currentLesson}
            currentSlide={currentSlide}
            onChangeSlide={idx => {
              setShowAllSlides(false);
              setCurrentSlide(idx);
            }}
            showAllSlides={showAllSlides}
            onToggleShowAll={() => setShowAllSlides(prev => !prev)}
            projectorMode={projectorMode}
            onToggleProjector={() => {
              setProjectorMode(prev => {
                const next = !prev;
                showToast(
                  next
                    ? '🖥️ تم تفعيل وضع السبورة الصافي للعرض (اضغط ESC للخروج)'
                    : 'تمت العودة للوضع الكامل.'
                );
                return next;
              });
            }}
            onSaveLesson={handleSaveCurrentLesson}
            onOpenCurtain={() => setCurtainOpen(true)}
            onSpeak={speakEnglish}
            onCopyText={handleCopyText}
            onApplyFollowup={handleApplyFollowup}
            extraNotesOpen={extraNotesOpen}
            extraPopupUnlocked={extraPopupUnlocked}
            onOpenExtraNotes={() => {
              setExtraPopupUnlocked(true);
              setExtraNotesOpen(true);
            }}
            onCloseExtraNotes={() => setExtraNotesOpen(false)}
            onUnlockExtraPopup={() => setExtraPopupUnlocked(true)}
          />
        </>
      )}

      <div style={{ display: activeRoom === 'image' ? 'block' : 'none' }}>
        <ImageRuleRoom
          onSpeak={speakEnglish}
          onCopyText={handleCopyText}
          onShowToast={showToast}
          onStudyParentRule={handleStudyParentRule}
          onSaveImageLesson={handleSaveImageLesson}
          initialLoadedLesson={initialLoadedImageLesson}
        />
      </div>

      <LibraryModal
        isOpen={libraryOpen}
        lessons={savedLessons}
        onClose={() => setLibraryOpen(false)}
        onLoadLesson={handleLoadSavedLesson}
        onLoadImageLesson={handleLoadSavedImageLesson}
        onDeleteLesson={handleDeleteSavedLesson}
      />

      <footer className="built-by-footer">
        • <strong>Built by Naif</strong>
      </footer>

      <div id="toast" className={`toast ${toastVisible ? 'show' : ''}`} role="status" aria-live="polite">
        {toastMsg}
      </div>
    </div>
  );
}
