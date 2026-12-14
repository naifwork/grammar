import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_LESSON,
  DEMO_IMAGE_DEEP_DIVE,
  DEMO_IMAGE_LESSON,
  IMAGE_ANALYSIS_BASE_PROMPT,
  buildGrammarPrompt,
  buildImageAnalysisPrompt,
  buildImageDeepDivePrompt,
  extractAndCleanJson,
  normalizeImageDeepDiveItem,
  normalizeImageLessonData,
  normalizeLessonData,
  tokenizeBidiText,
} from './grammarEngine';

test('DEFAULT_LESSON does not contain sentence builder field', () => {
  assert.equal('builder' in (DEFAULT_LESSON.essence.recipe || {}), false);
});

test('extractAndCleanJson parses fenced markdown JSON with trailing commas and smart quotes', () => {
  const raw = `Here is the response:
  \`\`\`json
  {
    "title": “Present Perfect”,
    "detectedLevel": "ثانوي",
    "sections": [
      { "order": 1, "label": "Rule", },
    ],
  }
  \`\`\`
  Done!`;
  const parsed = extractAndCleanJson<{ title: string; sections: Array<{ order: number }> }>(raw);
  assert.equal(parsed.title, 'Present Perfect');
  assert.equal(parsed.sections.length, 1);
  assert.equal(parsed.sections[0].order, 1);
});

test('extractAndCleanJson rejects empty or malformed input with helpful errors', () => {
  assert.throws(() => extractAndCleanJson('   '), /الصندوق فارغ/);
  assert.throws(() => extractAndCleanJson('no json here'), /الأقواس/);
  assert.throws(() => extractAndCleanJson('{ invalid: json }'), /خطأ في صياغة JSON/);
});

test('tokenizeBidiText wraps bracketed and inline English terms into chip segments', () => {
  const segments = tokenizeBidiText('استخدم [Present Perfect] مع كلمة already في الجملة');
  const chips = segments.filter(s => s.type === 'chip').map(s => s.value);
  assert.deepEqual(chips, ['Present Perfect', 'already']);
});

test('buildGrammarPrompt omits builder and image attachment instructions', () => {
  const prompt = buildGrammarPrompt({
    topicInput: 'Passive Voice',
    selectedMode: 'rule',
    selectedDepth: 'zero',
  });
  assert.equal(prompt.includes('"builder"'), false);
  assert.equal(prompt.includes('ورشة تركيب الجملة'), false);
  assert.equal(prompt.includes('attachImageWithPrompt'), false);
  assert.equal(prompt.includes('Passive Voice'), true);
});

test('buildImageAnalysisPrompt returns literal base prompt with region schema and integrates optional focus question', () => {
  const base = buildImageAnalysisPrompt('');
  assert.equal(base, IMAGE_ANALYSIS_BASE_PROMPT);
  assert.equal(base.includes('prerequisiteBridge'), true);
  assert.equal(base.includes('cleanEnglishText'), true);
  assert.equal(base.includes('"region"'), true);

  const withQ = buildImageAnalysisPrompt('اشرح التمرين B بالتفصيل');
  assert.equal(withQ.startsWith(IMAGE_ANALYSIS_BASE_PROMPT), true);
  assert.equal(withQ.includes('اشرح التمرين B بالتفصيل'), true);
});

test('normalizeLessonData strips builder and normalizes missing arrays', () => {
  const normalized = normalizeLessonData({
    title: 'Test Rule',
    essence: {
      whatIsIt: 'Definition',
      recipe: {
        type: 'linear',
        steps: [{ num: '1', role: 'subj', label: 'Subject' }],
        builder: { slots: [{ label: 'Should be removed' }] },
      },
    },
  });
  assert.equal(normalized.title, 'Test Rule');
  assert.equal('builder' in (normalized.essence.recipe || {}), false);
  assert.deepEqual(normalized.quiz, []);
});

test('normalizeImageLessonData sorts sections, clamps explicit regions, and generates fallback regions when omitted', () => {
  const normalized = normalizeImageLessonData({
    title: DEMO_IMAGE_LESSON.title,
    detectedLevel: 'ثانوي',
    quickSummary: 'ملخص',
    prerequisiteBridge: {
      needed: true,
      parentRuleName: 'Passive Voice',
      quickReminder: 'تذكير سريع',
    },
    sections: [
      {
        order: 2,
        label: 'Second',
        type: 'exercise',
        region: { x: -10, y: 50, width: 150, height: 60 },
        cleanEnglishText: 'Ex 1',
        arabicTranslation: 'ت1',
        explanation: 'ش1',
        exercises: [{ question: 'Q1', answer: 'A1', why: 'W1' }],
      },
      {
        order: 1,
        label: 'First',
        type: 'rule',
        cleanEnglishText: 'Rule 1',
        arabicTranslation: 'ق1',
        explanation: 'ش0',
      },
    ],
  });
  assert.equal(normalized.sections[0].order, 1);
  assert.equal(normalized.sections[1].order, 2);
  // Fallback region generated for section 1
  assert.equal(normalized.sections[0].region.width > 0, true);
  assert.equal(normalized.sections[0].region.height > 0, true);
  // Explicit region clamped within 0..100 for section 2
  assert.equal(normalized.sections[1].region.x, 0);
  assert.equal(normalized.sections[1].region.width, 100);
  assert.equal(normalized.sections[1].region.height, 50);

  assert.throws(() => normalizeImageLessonData({ title: 'Empty', sections: [] }), /sections/);
});

test('buildImageDeepDivePrompt and normalizeImageDeepDiveItem support deep explanation workspace', () => {
  const prompt = buildImageDeepDivePrompt({
    lesson: DEMO_IMAGE_LESSON,
    mode: 'deep_explain',
    targetSectionLabel: DEMO_IMAGE_LESSON.sections[0].label,
    userQuestion: 'لماذا نضع be بعد must؟',
  });
  assert.equal(prompt.includes('لماذا نضع be بعد must؟'), true);
  assert.equal(prompt.includes('"deepDive": true'), true);

  const normalized = normalizeImageDeepDiveItem(
    DEMO_IMAGE_DEEP_DIVE as unknown as Record<string, unknown>
  );
  assert.equal(normalized.mode, 'deep_explain');
  assert.equal(normalized.extraExamples.length, 2);
  assert.equal(normalized.extraExercises.length, 2);

  assert.throws(() => normalizeImageDeepDiveItem({}), /لم يتم العثور على محتوى/);
});
