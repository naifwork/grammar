import type {
  BidiSegment,
  ExplanationDepth,
  ExplanationMode,
  FollowupType,
  GrammarLesson,
  GrammarRole,
  ImageDeepDiveExample,
  ImageDeepDiveItem,
  ImageDeepDiveMode,
  ImageExercise,
  ImageRegion,
  ImageRuleLesson,
  ImageSection,
} from '../types/grammar';

export const STORAGE_KEY = 'naif_grammar_room_library_v2';

export const VALID_ROLES: GrammarRole[] = ['subj', 'aux', 'verb', 'obj', 'prep'];

export function isValidGrammarRole(role: unknown): role is GrammarRole {
  return typeof role === 'string' && VALID_ROLES.includes(role as GrammarRole);
}

export const DEFAULT_LESSON: GrammarLesson = {
  id: 'default-is-dilemma',
  mode: 'dilemma',
  ruleNameEn: 'Verb to Be (is) & Present Continuous',
  ruleNameAr: 'فعل الكينونة (is) والمضارع المستمر',
  signalWords: ['now', 'at the moment', 'look!', 'listen!', 'today'],
  title: 'لغز كلمة [is]: جسر ربط أم فعل مساعد؟',
  subtitle: 'لماذا نقول [Mohammed is a teacher] ثم نقول [Mohammed is drinking water]؟',
  essence: {
    whatIsIt:
      'كلمة [is] هي أحد أفعال الكينونة [Verb to Be] وتأتي مع الفاعل المفرد مثل [He / She / It / Mohammed].',
    whyLogic:
      'اللغة الإنجليزية تمنع وجود جملة بدون فعل؛ فإذا ترجمت (محمد معلم) حرفياً بلا فعل رفضتها القاعدة، فتأتي [is] كجسر يربط الاسم بصفته، أما مع الفعل المستمر فتساعده لتحديد الزمن الحاضر.',
    howToApply:
      'انظر للكلمة بعد [is]: إذا كانت اسماً أو صفة فهي فعل ربط وحيد، وإذا كانت فعلاً ينتهي بـ [ing] فهي فعل مساعد للزمن الآن.',
    recipe: {
      type: 'linear',
      title: '3️⃣ طريقة كتابة الجملة (خطوات التطبيق)',
      steps: [
        { num: '1', role: 'subj', label: 'اسم مفرد أو ضمير [He / She / It]', optional: false },
        { num: '2', role: 'aux', label: 'فعل مساعد أو ربط [is]', optional: false },
        { num: '3', role: 'verb', label: 'فعل + [ing] (أو اسم/صفة للوصف)', optional: false },
        { num: '4', role: 'obj', label: 'مفعول به', optional: true, optNote: 'قابل للحذف' },
        { num: '5', role: 'prep', label: 'مكان أو زمان مع حرف جر', optional: true, optNote: 'إضافة اختيارية' },
      ],
      studentDrills: [
        {
          stage: '1. الجملة الأساسية',
          en: 'Mohammed is drinking.',
          ar: 'مكتملة وصحيحة بدون مفعول به',
        },
        {
          stage: '2. + مفعول به',
          en: 'Mohammed is drinking water.',
          ar: 'أضفنا المفعول به [water]',
        },
        {
          stage: '3. + مكان / زمان',
          en: 'Mohammed is drinking water in class.',
          ar: 'أضفنا المكان مع حرف الجر',
        },
      ],
    },
    quickExampleEn: 'Mohammed is a teacher. / Mohammed is drinking water.',
    quickExampleAr: 'الأولى بلا حركة فـ [is] جسر ربط، والثانية بحركة مستمرة فـ [is] تحدد الزمن الحاضر.',
    arabicCompare: '',
    resolution: '',
    goldenRule: 'بلا حركة: [is] فعل ربط وحيد. مع فعل ينتهي بـ [ing]: [is] فعل مساعد للزمن الحاضر.',
  },
  tree: {
    pronounMatrix: {
      singularLabel: 'المفرد الغائب [He / She / It / Mohammed]',
      singularForm: 'is',
      singularNote: 'تأخذ [is] دائماً في الوصف والمضارع المستمر',
      pluralLabel: 'المتكلم والجمع [I / You / We / They]',
      pluralForm: 'am (مع I) / are (مع الجمع)',
      pluralNote: 'لا نستخدم [is] مع هذه المجموعة أبداً',
    },
    rootTitle: 'متى تستخدم [is] مع الفاعل المفرد؟',
    branches: [
      {
        badge: 'المسار 1: جملة وصفية (بلا حركة)',
        formula: 'Subject + is + Noun / Adjective',
        explanation: 'لوصف الاسم أو المهنة أو المكان دون أي فعل حركي.',
        exampleEn: 'Mohammed is a teacher.',
        exampleAr: 'محمدٌ معلمٌ ([is] هنا فعل ربط).',
      },
      {
        badge: 'المسار 2: حدث مستمر الآن',
        formula: 'Subject + is + Verb-ing',
        explanation: 'للتعبير عن فعل حركي يحدث لحظة الكلام.',
        exampleEn: 'Mohammed is drinking water.',
        exampleAr: 'محمدٌ يشربُ الماء الآن ([is] تحدد الزمن الحاضر).',
      },
    ],
  },
  forms: {
    affirmative: {
      en: 'Mohammed is drinking water.',
      ar: 'جملة مثبتة: الفاعل المفرد ثم [is] ثم الفعل + [ing].',
    },
    negative: {
      en: 'Mohammed is not drinking water.',
      ar: 'للنفي: نضع [not] بعد [is] مباشرة دون تغيير الفعل.',
    },
    question: {
      en: 'Is Mohammed drinking water?',
      ar: 'للسؤال: نقدّم [Is] في البداية ونضع علامة استفهام.',
    },
  },
  anatomyDiagrams: [
    {
      label: '1. جملة وصفية: [is] تعمل كجسر ربط',
      tokens: [
        { word: 'Mohammed', role: 'subj', roleLabel: 'الفاعل', subNote: 'مفرد' },
        { word: 'is', role: 'aux', roleLabel: 'فعل ربط', subNote: 'يسد فراغ الفعل' },
        { word: 'a teacher', role: 'obj', roleLabel: 'الوصف / الخبر', subNote: 'اسم بلا حركة' },
      ],
      arrows: [
        { from: 1, to: 0, label: 'يطابق المفرد', color: '#fbbf24' },
        { from: 1, to: 2, label: 'يربط الفاعل بالخبر', color: '#c084fc' },
      ],
    },
    {
      label: '2. جملة حركية: [is] تساعد الفعل [drinking]',
      tokens: [
        { word: 'Mohammed', role: 'subj', roleLabel: 'الفاعل', subNote: 'من يقوم بالفعل' },
        { word: 'is', role: 'aux', roleLabel: 'فعل مساعد', subNote: 'الزمن: الآن' },
        { word: 'drinking', role: 'verb', roleLabel: 'الفعل الأساسي', subNote: 'الحدث المستمر' },
        { word: 'water', role: 'obj', roleLabel: 'المفعول به', subNote: 'ما وقع عليه الفعل' },
      ],
      arrows: [{ from: 1, to: 2, label: 'يحدد الزمن الحاضر', color: '#34d399' }],
    },
  ],
  examples: [
    {
      parts: [
        { text: 'Sara', role: 'subj' },
        { text: 'is', role: 'aux' },
        { text: 'happy today.', role: 'obj' },
      ],
      arabic: 'سارة سعيدة اليوم.',
      why: '[happy] صفة بلا حركة، فجاءت [is] كفعل ربط.',
    },
    {
      parts: [
        { text: 'Sara', role: 'subj' },
        { text: 'is', role: 'aux' },
        { text: 'reading', role: 'verb' },
        { text: 'a book.', role: 'obj' },
      ],
      arabic: 'سارة تقرأ كتاباً الآن.',
      why: '[reading] حركة مستمرة، فجاءت [is] كفعل مساعد للزمن الحاضر.',
    },
  ],
  mistakes: [
    {
      wrong: 'Mohammed a teacher.',
      right: 'Mohammed is a teacher.',
      reason: 'ترجمة حرفية من العربية؛ الجملة الإنجليزية لا تصح بدون فعل [is].',
    },
    {
      wrong: 'Mohammed drinking water.',
      right: 'Mohammed is drinking water.',
      reason: 'الفعل المنتهي بـ [ing] يحتاج [is] قبله ليحدد الزمن الحاضر.',
    },
  ],
  quiz: [
    {
      question: 'أكمل الجملة الوصفية: Ali ___ a smart student.',
      options: ['is', 'drinking', 'is be', 'no word needed'],
      correctIndex: 0,
      explanation: 'لأن [a smart student] اسم/وصف ولا يوجد فعل حركي، نحتاج فعل الربط [is].',
    },
    {
      question: 'ما وظيفة كلمة [is] في جملة: [She is cooking dinner]؟',
      options: [
        'هي الفعل الحركي الأساسي',
        'فعل مساعد يحدد أن الطبخ يحدث الآن',
        'مفعول به',
        'حرف جر',
      ],
      correctIndex: 1,
      explanation: 'الفعل الحركي الأساسي هو [cooking]، أما [is] فوظيفتها فعل مساعد يحدد الزمن المضارع المستمر.',
    },
  ],
  extraNotes: [],
};

export const DEMO_IMAGE_LESSON: ImageRuleLesson = {
  title: 'المبني للمجهول مع الأفعال الناقصة [Modal Passive Voice]',
  detectedLevel: 'ثانوي',
  quickSummary:
    'تشرح هذه الصفحة كيفية تحويل الجمل التي تحتوي على أفعال ناقصة مثل [must / can / should] إلى صيغة المبني للمجهول عبر القاعدة [Modal + be + V3].',
  prerequisiteBridge: {
    needed: true,
    parentRuleName: 'Passive Voice (المبني للمجهول الأساسي)',
    quickReminder:
      'في المبني للمجهول [Passive Voice] نبدأ بالمفعول به بدلاً من الفاعل لأن الحدث أهم ممن فعله، والقاعدة الأم دائماً تعتمد على [Verb to Be + Past Participle (V3)].',
  },
  sections: [
    {
      order: 1,
      label: 'صندوق القاعدة أعلى الصفحة (Modal Verbs in Passive)',
      type: 'rule',
      region: { x: 7, y: 14, width: 86, height: 15 },
      cleanEnglishText: 'Subject (Object) + modal (can / must / should / will) + be + Past Participle (V3)',
      arabicTranslation: 'المفعول به (نائب الفاعل) + الفعل الناقص + be + التصريف الثالث للفعل.',
      explanation:
        'بعد الأفعال الناقصة مثل [can] و [must] و [should] نضع دائماً المصدر [be] كما هو بدون تغيير، ثم نأتي بالتصريف الثالث [V3] للفعل الأساسي.',
      exercises: [],
    },
    {
      order: 2,
      label: 'أمثلة التحويل في الجدول (Active -> Passive)',
      type: 'example',
      region: { x: 7, y: 31, width: 86, height: 20 },
      cleanEnglishText: 'Active: Students must follow the safety rules.\nPassive: The safety rules must be followed by students.',
      arabicTranslation: 'المعلوم: يجب على الطلاب اتباع قواعد السلامة. | المجهول: يجب أن تُتبع قواعد السلامة من قبل الطلاب.',
      explanation:
        'نقلنا المفعول به [The safety rules] إلى بداية الجملة، ثم أبقينا الفعل الناقص [must] وأضفنا [be] وحوّلنا [follow] إلى التصريف الثالث [followed].',
      exercises: [],
    },
    {
      order: 3,
      label: 'التمرين A: أكمل الجمل بصيغة المبني للمجهول',
      type: 'exercise',
      region: { x: 7, y: 53, width: 86, height: 39 },
      cleanEnglishText: 'A. Complete the sentences using the passive form of the verbs in brackets.',
      arabicTranslation: 'أكمل الجمل التالية باستخدام صيغة المبني للمجهول للأفعال بين الأقواس.',
      explanation:
        'انتبه لوجود الفعل الناقص قبل الفراغ؛ كل ما تحتاجه هو كتابة [be] متبوعة بالتصريف الثالث [V3] للفعل بين الأقواس.',
      exercises: [
        {
          question: '1. The homework should ___ (submit) before Sunday.',
          answer: 'be submitted',
          why: 'بعد الفعل الناقص [should] نضع [be] ثم التصريف الثالث من [submit] وهو [submitted] مع تضعيف حرف [t].',
        },
        {
          question: '2. This problem can ___ (solve) easily with teamwork.',
          answer: 'be solved',
          why: 'وجود [can] يتطلب [be + V3]، والتصريف الثالث من الفعل المنتظم [solve] هو [solved].',
        },
      ],
    },
  ],
  deepNotes: [],
};

export const DEMO_IMAGE_DEEP_DIVE: ImageDeepDiveItem = {
  id: 'demo-deep-modal-passive',
  mode: 'deep_explain',
  title: 'لماذا نستخدم [be] الثابتة بعد الفعل الناقص ولا نستخدم [is / are / been]؟',
  targetSectionLabel: 'صندوق القاعدة أعلى الصفحة (Modal Verbs in Passive)',
  keyInsight:
    'الأفعال الناقصة مثل [can / must / should / will] تفرض قانوناً حديدياً في الإنجليزية: الكلمة التي تليها مباشرةً يجب أن تكون في المصدر المجرد [Base Form]، والمصدر المجرد من أفعال الكينونة هو [be] دائماً مهما كان الفاعل مفرداً أو جمعاً.',
  detailedExplanation:
    'في المبني للمجهول العادي نغير فعل الكينونة حسب الفاعل والزمن ([is / are / was / were]). لكن بمجرد دخول فعل ناقص مثل [must] أو [should]، يتولى الفعل الناقص قيادة الجملة ويجبر فعل الكينونة على العودة إلى شكله الأصلي [be]. لذلك نقول [The book must be read] للمفرد و [The books must be read] للجمع دون أي تغيير في [be].',
  commonTrap:
    'الخطأ الأشهر في الاختبارات هو كتابة [The homework should is submitted] أو [must been done]؛ تذكّر دائماً: بعد [Modal] نضع [be] فقط ثم [V3].',
  extraExamples: [
    {
      en: 'All library books must be returned on time.',
      ar: 'يجب إعادة جميع كتب المكتبة في الوقت المحدد.',
      note: 'الفاعل جمع [All library books] ومع ذلك بقيت [be] كما هي بعد [must].',
    },
    {
      en: 'This email will be sent tomorrow morning.',
      ar: 'سيتم إرسال هذا البريد الإلكتروني صباح الغد.',
      note: 'استخدمنا [will + be + V3] للمستقبل في المبني للمجهول.',
    },
  ],
  extraExercises: [
    {
      question: 'All mobile phones must ___ (turn off) during the exam.',
      answer: 'be turned off',
      why: 'بعد الفعل الناقص [must] نضع [be] ثم التصريف الثالث من [turn off] وهو [turned off].',
    },
    {
      question: 'The new bridge will ___ (open) next month.',
      answer: 'be opened',
      why: 'مع المستقبل المجهول نستخدم [will + be + V3] فتصبح [be opened].',
    },
  ],
};

export const DEMO_TEXTBOOK_SVG_DATA_URL = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1040" viewBox="0 0 800 1040">
  <rect width="800" height="1040" fill="#f7f5ee"/>
  <rect x="34" y="34" width="732" height="972" rx="14" fill="#ffffff" stroke="#d6d3c4" stroke-width="2"/>
  <rect x="64" y="68" width="672" height="58" rx="8" fill="#0f766e"/>
  <text x="90" y="106" font-family="Arial, sans-serif" font-size="24" font-weight="bold" fill="#ffffff">Unit 4 · Grammar Focus: Modal Passive Voice</text>
  <rect x="64" y="152" width="672" height="148" rx="10" fill="#ecfdf5" stroke="#10b981" stroke-width="2"/>
  <text x="86" y="186" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#065f46">1. Rule Box</text>
  <text x="86" y="224" font-family="Arial, sans-serif" font-size="20" fill="#0f172a">Object + modal (can / must / should / will) + be + V3</text>
  <text x="86" y="262" font-family="Arial, sans-serif" font-size="16" fill="#334155">Use modal passive when the action is more important than the doer.</text>
  <rect x="64" y="330" width="672" height="196" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
  <text x="86" y="366" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#0369a1">2. Active to Passive Examples</text>
  <text x="86" y="410" font-family="Arial, sans-serif" font-size="18" fill="#475569">Active:  Students must follow the safety rules.</text>
  <text x="86" y="452" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#0f766e">Passive: The safety rules must be followed by students.</text>
  <text x="86" y="494" font-family="Arial, sans-serif" font-size="17" fill="#334155">Passive: Clean water can be saved by everyone.</text>
  <rect x="64" y="558" width="672" height="390" rx="10" fill="#fffbeb" stroke="#f59e0b" stroke-width="2"/>
  <text x="86" y="596" font-family="Arial, sans-serif" font-size="19" font-weight="bold" fill="#92400e">3. Exercise A — Practice</text>
  <text x="86" y="636" font-family="Arial, sans-serif" font-size="16" fill="#451a03">Complete the sentences using the passive form of the verbs in brackets:</text>
  <text x="86" y="704" font-family="Arial, sans-serif" font-size="19" fill="#0f172a">1. The homework should _______________ (submit) before Sunday.</text>
  <text x="86" y="776" font-family="Arial, sans-serif" font-size="19" fill="#0f172a">2. This problem can _______________ (solve) easily with teamwork.</text>
  <text x="86" y="848" font-family="Arial, sans-serif" font-size="19" fill="#0f172a">3. All library books must _______________ (return) on time.</text>
  <text x="640" y="984" font-family="Arial, sans-serif" font-size="14" fill="#64748b">Page 42</text>
</svg>`)}`;

/**
 * Safely splits an Arabic/English string into plain text and highlighted English chips.
 * Avoids raw HTML injection by returning structured tokens for React rendering.
 */
export function tokenizeBidiText(str: string | undefined | null): BidiSegment[] {
  if (!str) return [];
  const input = String(str);
  const segments: BidiSegment[] = [];

  // Match either explicit bracketed [English Term] OR standalone Latin phrases
  const combinedRegex = /\[([^\]]+)\]|([A-Za-z_][A-Za-z0-9_\s'+\-/.,?!]{1,70}[A-Za-z0-9_?!.])/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = combinedRegex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', value: input.slice(lastIndex, match.index) });
    }

    if (match[1] !== undefined) {
      segments.push({ type: 'chip', value: match[1].trim() });
    } else if (match[2] !== undefined) {
      const trimmed = match[2].trim();
      const leadingSpaces = match[2].slice(0, match[2].indexOf(trimmed));
      const trailingSpaces = match[2].slice(match[2].indexOf(trimmed) + trimmed.length);
      if (leadingSpaces) segments.push({ type: 'text', value: leadingSpaces });
      if (trimmed) segments.push({ type: 'chip', value: trimmed });
      if (trailingSpaces) segments.push({ type: 'text', value: trailingSpaces });
    }

    lastIndex = combinedRegex.lastIndex;
  }

  if (lastIndex < input.length) {
    segments.push({ type: 'text', value: input.slice(lastIndex) });
  }

  return segments;
}

/**
 * Extracts and cleans JSON from raw AI responses (including markdown fences, trailing commas, smart quotes).
 */
export function extractAndCleanJson<T = Record<string, unknown>>(rawText: string): T {
  if (!rawText || !rawText.trim()) {
    throw new Error('الصندوق فارغ! يرجى لصق كود JSON أولاً.');
  }
  let text = rawText.trim();
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    text = fenceMatch[1].trim();
  }
  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error('لم يتم العثور على هيكل JSON صالح (الأقواس { } مفقودة).');
  }
  text = text.slice(firstBrace, lastBrace + 1);
  text = text.replace(/,\s*([}\]])/g, '$1').replace(/[\u201C\u201D]/g, '"');
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(
      'تعذر قراءة الكود بسبب خطأ في صياغة JSON من الذكاء الاصطناعي. تأكد من نسخ الرد كاملاً.'
    );
  }
}

export function buildGrammarPrompt(options: {
  topicInput: string;
  selectedMode: ExplanationMode;
  selectedDepth: ExplanationDepth;
}): string {
  const { topicInput, selectedMode, selectedDepth } = options;

  const depthDesc: Record<ExplanationDepth, string> = {
    zero: 'مستوى من الصفر تماماً: استخدم لغة عربية مبسطة جداً وتشبيهات واضحة مع الحفاظ التام على الدقة النحوية.',
    medium: 'مستوى متوسط: شرح متوازن يجمع بين التبسيط والدقة النحوية.',
    deep: 'مستوى متعمق: اشمل الحالات الخاصة، النفي، السؤال، والفروقات الدقيقة.',
  };

  const sharedStructureRules = `
قواعد بيداغوجية صارمة لضمان الفهم الحقيقي ومنع التشتت:
1. قاعدة الدرس الواحد المركز (ممنوع الخلط):
   * اشرح قاعدة واحدة فقط في كل كائن درس!
   * إذا احتوى السؤال على أكثر من قاعدة مستقلة، افصلها داخل مصفوفة "lessons" بحيث يحصل كل موضوع على درس مستقل كامل بأمثلة وأسئلة خاصة به.
   * عند استخراج 3 قواعد أو أكثر في مصفوفة "lessons"، اجعل كل درس مركزاً (مثالان في examples، وخطآن في mistakes، وسؤالان في quiz) حتى يظل الكود سريعاً ومكتملاً دون انقطاع.
2. بناء الفهم الحقيقي في الشريحة الأولى (essence) عبر 3 أركان واضحة:
   * "whatIsIt" (ماهية القاعدة - ما هي؟): عرّف القاعدة وأدواتها ببساطة ووضوح (18 إلى 30 كلمة).
   * "whyLogic" (الأساس والسر المنطقي - لماذا تعمل هكذا؟): اشرح السبب المنطقي أو المقارنة بالعربية ليفهم المتعلم "لماذا" ولا يحفظ حفظاً أعمى (22 إلى 35 كلمة).
   * "recipe" (طريقة كتابة الجملة بترقيم ذكي متكيّف مع نوع القاعدة):
     * شرطان إلزاميان داخل جميع خطوات "recipe":
       1) لا تقفز فوق خانة الفاعل أبداً! اذكر (الفاعل: اسم أو ضمير) صراحةً في موضعه الصحيح في كل جملة أو كتلة.
       2) أضف تنبيه الثبات أو المطابقة بجانب الأفعال المساعدة لمنع فخ المفرد مثل [he / she / it] (مثلاً: اكتب "[had] ثابتة مع المفرد والجمع" أو "[would have] ثابتة بـ [have] حتى مع [he / she]" أو "[am / is / are] حسب الفاعل").
     * الحالة أ — القواعد ذات الجملة الواحدة (مثل الأزمنة، النفي، المبني للمجهول): اجعل "type": "linear" وضع مصفوفة "steps" مرقّمة من 1 إلى 4 أو 5 خطوات؛ كل خطوة تحتوي على: "num" (رقمها)، "role" ("subj" أو "aux" أو "verb" أو "obj" أو "prep")، "label" (وصف مبسط للخطوة يتضمن تنبيه الثبات/المطابقة عند الحاجة)، "optional" (false للأركان الأساسية، و true للعناصر القابلة للحذف مثل المفعول به أو المكان وحرف الجر)، و "optNote" ("قابل للحذف" أو "إضافة اختيارية" عند optional: true).
     * الحالة ب — القواعد المركبة من جملتين (مثل قواعد [If]، و [When / As soon as]، و [Although]): لا تكتب ترقيماً طويلاً من 1 إلى 8! اجعل "type": "two_blocks" وقسّمها إلى كتلتين قصيرتين: "block1Title" و "block1Steps" (3 خطوات فقط 1-2-3 تبدأ بـ [أداة الربط + الفاعل])، ثم "connector": "، (فاصلة)"، ثم "block2Title" و "block2Steps" (3 خطوات فقط 1-2-3 تبدأ بـ [الفاعل + الفعل المساعد مع تنبيه ثباته]).
     * الحالة ج — قواعد الاختيار بين أداتين (مثل [a / an] أو [since / for]): اجعل "type": "choice" وضع في "steps" خطوتين فقط (1. افحص ما بعد الفراغ، 2. اختر الأداة المناسبة).
     * أضف داخل "recipe" مصفوفة "studentDrills" (2 إلى 3 أمثلة متدرجة لتطبيق المتعلم: تبدأ بالجملة الأساسية القصيرة ثم توسعها بإضافة المفعول به أو المكان، ونوّع فيها الفاعل ليشمل المفرد [he / she]، وكل عنصر يحتوي على "stage" و "en" و "ar").
   * "goldenRule": الخلاصة الذهبية في سطر واحد حاسم (10 إلى 16 كلمة).
3. الهوية الرسمية والصيغ الثلاث وبوصلة الضمائر:
   * اكتب "ruleNameEn" (الاسم العلمي الإنجليزي الدقيق للقاعدة) و"ruleNameAr" (الاسم العربي الدقيق للقاعدة) في كل درس.
   * أضف "signalWords" (مصفوفة من 3 إلى 5 كلمات مفتاحية دالة على القاعدة في الاختبارات، أو مصفوفة فارغة [] إذا لم تكن للقاعدة كلمات دلالية محددة).
   * أضف "forms" (جملة مرجعية واحدة بصيغها الثلاث: "affirmative" للإثبات، "negative" للنفي، "question" للسؤال، كل صيغة تحتوي على "en" و "ar").
   * في "tree": إذا كانت القاعدة تتغير حسب المفرد والجمع (مثل [am/is/are] أو [do/does] أو [have/has] أو [was/were]) أضف كائن "pronounMatrix"؛ وإلا اجعله null.
4. وضوح بقية الشرائح بلا حشو وبلا بخل مخلّ:
   * "explanation" في التشجير، و"why" في الأمثلة، و"reason" في الأخطاء: جملة تعليلية مفيدة (10 إلى 16 كلمة) توضح السبب بلغة بسيطة وتبتعد عن المصطلحات النحوية المعقدة.
5. الدقة النحوية 150%: فرّق بدقة بين الفعل الرابط (Linking Verb) والفعل المساعد (Auxiliary Verb) والفعل الأساسي (Main Verb).
6. أخرج النتيجة بصيغة JSON صالحة 100% فقط، بدون أي مقدمات أو خاتمات خارج كود JSON.
7. لمنع تداخل النصوص العربية والإنجليزية: أي كلمة أو رمز إنجليزي تكتبه داخل أي نص عربي ضعه حصراً بين قوسين مربعين هكذا: [is] أو [Verb + ing].
8. في مصفوفة tokens، قسم الجملة إلى وحدات واضحة وحدد لكل وحدة role من هذه القيم الخمس فقط:
   * "subj" (الفاعل)
   * "aux" (فعل مساعد / فعل ربط / محدد زمن)
   * "verb" (الفعل الحركي الأساسي)
   * "obj" (مفعول به / خبر / صفة / اسم مكمل)
   * "prep" (حرف جر / ظرف / إضافة زمان أو مكان)
9. في arrows، حدد الأسهم البصرية التي تربط بين الكلمات (from و to هما رقم فهرس الكلمة في tokens يبدأ من 0).`;

  const lessonSchemaTemplate = `{
  "lessons": [
    {
      "mode": "${selectedMode}",
      "ruleNameEn": "Official English Grammar Rule Name",
      "ruleNameAr": "الاسم الرسمي للقاعدة بالعربية",
      "signalWords": ["keyword1", "keyword2", "keyword3"],
      "title": "عنوان محدد لقاعدة واحدة فقط",
      "subtitle": "سؤال محوري واضح يلخّص هدف هذه القاعدة",
      "essence": {
        "whatIsIt": "ماهية القاعدة: تعريف مبسط للقاعدة والكلمات المستخدمة فيها (ضع الإنجليزية بين [ ])",
        "whyLogic": "الأساس المنطقي: لماذا تعمل القاعدة بهذه الطريقة وكيف نقربها للعربية؟",
        "recipe": {
          "type": "linear",
          "title": "3️⃣ طريقة كتابة الجملة (خطوات التطبيق)",
          "steps": [
            { "num": "1", "role": "subj", "label": "اسم أو ضمير (الفاعل)", "optional": false },
            { "num": "2", "role": "aux", "label": "فعل مساعد (مع تنبيه الثبات أو المطابقة)", "optional": false },
            { "num": "3", "role": "verb", "label": "الفعل الأساسي", "optional": false },
            { "num": "4", "role": "obj", "label": "مفعول به", "optional": true, "optNote": "قابل للحذف" }
          ],
          "studentDrills": [
            { "stage": "1. الجملة الأساسية", "en": "Short core sentence.", "ar": "توضيح الاكتمال" },
            { "stage": "2. + إضافة اختيارية", "en": "Expanded sentence with object.", "ar": "توضيح الإضافة" }
          ]
        },
        "goldenRule": "القاعدة الذهبية المركّزة في سطر واحد"
      },
      "tree": {
        "pronounMatrix": null,
        "rootTitle": "تفرعات وحالات هذه القاعدة",
        "branches": [
          { "badge": "الحالة الأولى", "formula": "Structure / Formula", "explanation": "متى وكيف نستخدم هذه الحالة؟", "exampleEn": "First English example.", "exampleAr": "الترجمة العربية مع التوضيح" },
          { "badge": "الحالة الثانية", "formula": "Second Structure", "explanation": "متى وكيف نستخدم الحالة الثانية؟", "exampleEn": "Second English example.", "exampleAr": "الترجمة العربية مع التوضيح" }
        ]
      },
      "forms": {
        "affirmative": { "en": "Affirmative example.", "ar": "توضيح صيغة الإثبات" },
        "negative": { "en": "Negative example.", "ar": "توضيح صيغة النفي" },
        "question": { "en": "Question example?", "ar": "توضيح صيغة السؤال" }
      },
      "anatomyDiagrams": [
        {
          "label": "تشريح جملة تطبيقية على القاعدة",
          "tokens": [ { "word": "Word1", "role": "subj", "roleLabel": "الفاعل", "subNote": "وظيفتها" }, { "word": "Word2", "role": "verb", "roleLabel": "الفعل", "subNote": "وظيفتها" } ],
          "arrows": [ { "from": 0, "to": 1, "label": "العلاقة النحوية", "color": "#34d399" } ]
        }
      ],
      "examples": [ { "parts": [ { "text": "She", "role": "subj" }, { "text": "is", "role": "aux" }, { "text": "ready.", "role": "obj" } ], "arabic": "الترجمة العربية", "why": "تعليل واضح لسبب الصياغة" } ],
      "mistakes": [ { "wrong": "صياغة خاطئة شائعة", "right": "الصياغة الصحيحة", "reason": "سبب الخطأ وكيف نتجنبه" } ],
      "quiz": [ { "question": "سؤال اختيار من متعدد يختبر فهم القاعدة", "options": ["خيار 1", "خيار 2", "خيار 3", "خيار 4"], "correctIndex": 0, "explanation": "توضيح سبب صحة الإجابة" } ]
    }
  ]
}`;

  const topic = topicInput.trim() || 'لغز كلمة is مع الاسم ومع الفعل المستمر';
  const modeDesc =
    selectedMode === 'dilemma'
      ? 'حل معضلة منطقية وتفكيك سبب اللخبطة في ذهن المتعلم العربي من الجذور.'
      : 'شرح قاعدة نحوية متكاملة من الأساس (ماهيتها، منطقها، وطريقة كتابة الجملة خطوة بخطوة).';

  return `أنت أستاذ لغويات وخبير في تبسيط قواعد اللغة الإنجليزية للناطقين بالعربية بدقة علمية 150%.
المطلوب: ${modeDesc}
مستوى الشرح: ${depthDesc[selectedDepth]}
موضوع/سؤال المتعلم: "${topic}"
${sharedStructureRules}

التزم بهذا الهيكل الدقيق لـ JSON:
${lessonSchemaTemplate}`;
}

export function buildFollowupPrompt(
  type: FollowupType,
  lesson: GrammarLesson,
  branchQuestion?: string
): string {
  const lessonContext = `القاعدة الحالية: "${lesson.title}" (${lesson.subtitle}). القاعدة الذهبية: "${lesson.essence.goldenRule}".`;
  const colorRolesRule = `في extraExamples حدد role لكل جزء من هذه القيم الخمس فقط: "subj" (فاعل)، "aux" (فعل مساعد/ربط)، "verb" (فعل أساسي)، "obj" (مفعول/خبر/صفة)، "prep" (حرف جر/ظرف). ضع أي كلمة إنجليزية داخل النص العربي بين [ ].`;

  if (type === 'more_questions') {
    return `أنت خبير تعليمي في قواعد اللغة الإنجليزية.\nالسياق: المتعلم يدرس حالياً هذا الدرس: ${lessonContext}\nالمطلوب: أنشئ 5 أسئلة اختيار من متعدد جديدة ومختلفة تختبر فهمه العميق لنفس هذه القاعدة بدقة 150%، دون تكرار الأسئلة السابقة.\nضع أي كلمة إنجليزية داخل النص العربي بين [ ].\nأخرج JSON صالح 100% فقط بهذا الشكل:\n{\n  "followupType": "more_questions",\n  "quiz": [\n    {\n      "question": "نص السؤال",\n      "options": ["خيار 1", "خيار 2", "خيار 3", "خيار 4"],\n      "correctIndex": 0,\n      "explanation": "شرح دقيق لسبب صحة الإجابة"\n    }\n  ]\n}`;
  }
  if (type === 'simpler') {
    return `أنت خبير في تبسيط قواعد اللغة الإنجليزية لمن مستواه صفر.\nالسياق: المتعلم يدرس حالياً: ${lessonContext}\nالمطلوب: بسّط الفكرة بدون فقرات طويلة عبر 3 نقاط مركّزة وتشبيه حياتي ملموس بدقة نحوية 150%.\n${colorRolesRule}\nأخرج JSON صالح 100% فقط بهذا الشكل:\n{\n  "followupType": "simpler",\n  "noteTitle": "تبسيط إضافي: الفكرة بتشبيه حياتي",\n  "directVerdict": "خلاصة القاعدة في سطر واحد سهل جداً (10 إلى 15 كلمة)",\n  "keyDifference": "تشبيه حياتي ملموس يقرّب الفكرة للمتعلم العربي (15 إلى 25 كلمة)",\n  "quickTest": "خطوة سريعة يطبقها المتعلم للتأكد من صحة جملته (10 إلى 15 كلمة)",\n  "extraExamples": [\n    {\n      "parts": [ { "text": "He", "role": "subj" }, { "text": "is", "role": "aux" }, { "text": "tall.", "role": "obj" } ],\n      "arabic": "الترجمة",\n      "why": "التوضيح السريع"\n    }\n  ]\n}`;
  }
  const rawQ =
    (branchQuestion || '').trim() || 'لماذا نستخدم هذا الزمن بالتحديد وكيف نصيغ النفي والسؤال؟';
  const safeTitleQ = rawQ.split('"').join("'");
  return `أنت أستاذ لغويات وخبير في قواعد اللغة الإنجليزية بدقة 150%.\nالسياق (نحن داخل نفس الدرس ولا نبدأ درساً جديداً): ${lessonContext}\nسؤال المتعلم التابع لنفس القاعدة: "${safeTitleQ}"\nالمطلوب: أجب عن هذا السؤال التفرعي بدقة علمية عالية مع تفكيك الإجابة إلى 3 بطاقات قصيرة ومباشرة بدون حشو، وقدم مثالين ملونين وسؤالاً تدريبياً واحداً.\n${colorRolesRule}\nأخرج JSON صالح 100% فقط بهذا الشكل:\n{\n  "followupType": "branch_question",\n  "noteTitle": "توضيح تابع: ${safeTitleQ}",\n  "directVerdict": "الحكم المباشر على سؤال المتعلم في سطر واحد حاسم (10 إلى 15 كلمة)",\n  "keyDifference": "الفرق الجوهري بين التركيبين أو سبب الاختلاف بدقة نحوية (18 إلى 28 كلمة)",\n  "quickTest": "اختبار أو علامة عملية سريعة للتمييز بينهما في أي جملة (10 إلى 16 كلمة)",\n  "extraExamples": [\n    { "parts": [ { "text": "I", "role": "subj" }, { "text": "am used", "role": "obj" }, { "text": "to", "role": "prep" }, { "text": "coffee.", "role": "obj" } ], "arabic": "الترجمة", "why": "التوضيح" }\n  ],\n  "quiz": [\n    { "question": "سؤال سريع للتأكد من فهم هذه الجزئية", "options": ["خيار 1", "خيار 2", "خيار 3", "خيار 4"], "correctIndex": 0, "explanation": "شرح الإجابة" }\n  ]\n}`;
}

export const IMAGE_ANALYSIS_BASE_PROMPT = `أنت معلم لغة إنجليزية خبير ومصمم محتوى تعليمي للعرب. سأرفق لك صورة لصفحة كتاب أو ورقة عمل أو تمرين.
مهمتك: تحليل محتوى الصورة بدقة وتحويله إلى كود JSON صالح 100% فقط (بدون أي مقدمات أو شروحات خارج الكود) ليعمل داخل "غرفة صورة وقاعدة" التفاعلية.

القواعد التربوية والتقنية الصارمة:
1. التكيف التلقائي مع المستوى: استنتج من تصميم الصورة ومفرداتها هل هي موجهة لـ (مرحلة ابتدائية/متوسطة) أم (ثانوية/جامعية)، واضبط بساطة اللغة أو عمق التحليل تلقائياً دون أي تعقيد.
2. معالجة رداءة التصوير: أعد كتابة النصوص الإنجليزية الموجودة في الصورة بشكل نظيف ومصحح إملائياً في حقل \`cleanEnglishText\` ليتمكن الطالب من قراءتها بوضوح. وإذا كان هناك جزء مقطوع أو غير مقروء تماماً، اكتب مكانه: "[جزء غير واضح في الصورة]" ولا تخمّن من عندك.
3. الجسر التأسيسي (مهم جداً لمناهج الثانوي): إذا اكتشفت أن الصورة تشرح جزئية إضافية أو حالة متقدمة مبنية على قاعدة سابقة لم تُشرح في الصورة (مثلاً تشرح المبني للمجهول مع الأفعال الناقصة دون شرح أصل المبني للمجهول)، فاجعل \`needed: true\` واكتب تذكيراً سريعاً بالقاعدة الأم في 3 أسطر كحد أقصى. أما إذا كانت القاعدة مشروحة من أساسها فاجعل \`needed: false\`.
4. التنظيم المرافق للصورة والإحداثيات التفاعلية (\`region\`): قسّم محتوى الصورة إلى بطاقات متسلسلة من الأعلى للأسفل (القاعدة، الأمثلة، الجداول، التمارين) وقدّر بدقة مكان كل جزء فوق الصورة داخل كائن \`region\` كنسب مئوية من \`0\` إلى \`100\` (\`x\` من اليسار، \`y\` من الأعلى، \`width\` العرض، \`height\` الارتفاع) ليتمكن الطالب من النقر مباشرةً على أي جزء من الصورة فيظهر شرحه فوراً.
5. ضع الكلمات والمصطلحات الإنجليزية داخل النصوص العربية بين أقواس مربعة مثل [Present Perfect] لتظهر بتنسيق مميز.

التزم بهيكل الـ JSON التالي حصراً:
{
  "title": "عنوان القاعدة أو الدرس المستنتج من الصورة",
  "detectedLevel": "المستوى المستنتج (مثلاً: متوسط / ثانوي)",
  "quickSummary": "خلاصة فكرة الصفحة في جملتين واضحتين",
  "prerequisiteBridge": {
    "needed": true,
    "parentRuleName": "اسم القاعدة الأساسية بالانجليزية للبحث عنها في غرفة القواعد",
    "quickReminder": "شرح تأسيسي سريع ومبسط يذكر الطالب بالقاعدة الأم قبل البدء بشرح الصورة"
  },
  "sections": [
    {
      "order": 1,
      "label": "عنوان الجزء في الصورة (مثلاً: شرح القاعدة أعلى الصفحة / الجدول / التمرين A)",
      "type": "rule | example | exercise",
      "region": { "x": 6, "y": 12, "width": 88, "height": 22 },
      "cleanEnglishText": "النص الإنجليزي المنقول من هذا الجزء بعد تنظيفه وتنسيقه",
      "arabicTranslation": "الترجمة العربية الدقيقة والسلسة للنص",
      "explanation": "الشرح الذكي والمبسط لهذا الجزء، مع توضيح القاعدة وكيفية التطبيق",
      "exercises": [
        {
          "question": "نص السؤال أو الجملة كما في التمرين",
          "answer": "الإجابة الصحيحة",
          "why": "سبب اختيار هذه الإجابة باختصار ووضوح"
        }
      ]
    }
  ]
}`;

export function buildImageAnalysisPrompt(focusQuestion?: string): string {
  const trimmed = (focusQuestion || '').trim();
  if (!trimmed) {
    return IMAGE_ANALYSIS_BASE_PROMPT;
  }
  return `${IMAGE_ANALYSIS_BASE_PROMPT}\n\nسؤال أو تركيز محدد من الطالب حول الصورة: "${trimmed}"`;
}

export function buildImageDeepDivePrompt(options: {
  lesson: ImageRuleLesson;
  mode: ImageDeepDiveMode;
  targetSectionLabel?: string;
  userQuestion?: string;
}): string {
  const { lesson, mode, targetSectionLabel, userQuestion } = options;
  const sectionNote = targetSectionLabel
    ? `الجزء المحدد من الصورة للتركيز عليه: "${targetSectionLabel}".`
    : 'التركيز على كامل الصفحة والقاعدة المشروحة فيها.';
  const questionNote = userQuestion?.trim()
    ? `سؤال الطالب المحدد: "${userQuestion.trim()}".`
    : '';

  const modeTaskMap: Record<ImageDeepDiveMode, string> = {
    deep_explain:
      'قدّم شرحاً عميقاً ودقيقاً يفكك السبب النحوي الخفي، الفروقات الدقيقة، والفخ الشائع في الاختبارات، مع مثالين إضافيين وسؤالين تدريبيين.',
    simpler:
      'أعد شرح الفكرة بأسلوب مبسّط جداً للمبتدئ مع تشبيه حياتي ملموس وأمثلة قصيرة وسهلة الفهم وتمرينين بسيطين.',
    more_exercises:
      'أنشئ 4 تمارين إضافية متدرجة الصعوبة تحاكي تمارين نفس الصفحة في الكتاب، مع الإجابة الصحيحة وتعليل واضح لكل إجابة.',
  };

  return `أنت معلم لغة إنجليزية خبير ومصمم محتوى تعليمي للعرب.
السياق (نحن داخل مساحة الشرح الإضافي والعميق لصفحة كتاب سبق تحليلها):
- عنوان الصفحة: "${lesson.title}"
- المستوى: "${lesson.detectedLevel}"
- خلاصة الصفحة: "${lesson.quickSummary}"
- ${sectionNote}
${questionNote ? `- ${questionNote}` : ''}

المطلوب: ${modeTaskMap[mode]}
ضع الكلمات والمصطلحات الإنجليزية داخل النص العربي بين أقواس مربعة مثل [be + V3].
أخرج كود JSON صالح 100% فقط (بدون أي كلام خارج الكود) بهذا الهيكل حصراً:
{
  "deepDive": true,
  "mode": "${mode}",
  "title": "عنوان واضح ومباشر للشرح الإضافي أو العميق",
  "targetSectionLabel": "${targetSectionLabel || ''}",
  "keyInsight": "الخلاصة الجوهرية والفكرة المفتاحية في سطرين واضحين",
  "detailedExplanation": "الشرح العميق أو المبسط بالتفصيل الواضح والمنظم",
  "commonTrap": "تنبيه لأشهر فخ أو خطأ يقع فيه الطلاب في هذه الجزئية",
  "extraExamples": [
    {
      "en": "Clear English example sentence.",
      "ar": "الترجمة العربية السلسة",
      "note": "ملاحظة تطبيقية قصيرة على المثال"
    }
  ],
  "extraExercises": [
    {
      "question": "نص السؤال التدريبي الإضافي",
      "answer": "الإجابة الصحيحة",
      "why": "سبب الاختيار باختصار ووضوح"
    }
  ]
}`;
}

export function normalizeLessonData(
  data: Record<string, unknown>,
  fallbackMode: ExplanationMode = 'dilemma'
): GrammarLesson {
  const ess = (data.essence as Record<string, unknown>) || {};
  const examples = Array.isArray(data.examples) ? data.examples : [];
  const firstExampleParts = Array.isArray((examples[0] as Record<string, unknown>)?.parts)
    ? ((examples[0] as Record<string, unknown>).parts as Array<{ text?: string }>)
    : [];
  const rawRecipe = (ess.recipe as Record<string, unknown>) || null;
  let cleanRecipe: GrammarLesson['essence']['recipe'] = null;
  if (rawRecipe) {
    cleanRecipe = {
      type:
        rawRecipe.type === 'two_blocks' || rawRecipe.type === 'choice'
          ? rawRecipe.type
          : 'linear',
      title: typeof rawRecipe.title === 'string' ? rawRecipe.title : undefined,
      steps: Array.isArray(rawRecipe.steps) ? rawRecipe.steps : undefined,
      block1Title: typeof rawRecipe.block1Title === 'string' ? rawRecipe.block1Title : undefined,
      block1Steps: Array.isArray(rawRecipe.block1Steps) ? rawRecipe.block1Steps : undefined,
      connector: typeof rawRecipe.connector === 'string' ? rawRecipe.connector : undefined,
      block2Title: typeof rawRecipe.block2Title === 'string' ? rawRecipe.block2Title : undefined,
      block2Steps: Array.isArray(rawRecipe.block2Steps) ? rawRecipe.block2Steps : undefined,
      studentDrills: Array.isArray(rawRecipe.studentDrills) ? rawRecipe.studentDrills : undefined,
    };
  }

  const treeObj = (data.tree as Record<string, unknown>) || {};

  return {
    id:
      typeof data.id === 'string' && data.id
        ? data.id
        : 'lesson-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
    mode: data.mode === 'rule' || data.mode === 'dilemma' ? data.mode : fallbackMode,
    ruleNameEn: typeof data.ruleNameEn === 'string' ? data.ruleNameEn : '',
    ruleNameAr: typeof data.ruleNameAr === 'string' ? data.ruleNameAr : '',
    signalWords: Array.isArray(data.signalWords)
      ? data.signalWords.map(w => String(w))
      : [],
    title: typeof data.title === 'string' && data.title ? data.title : 'شرح قاعدة إنجليزية',
    subtitle: typeof data.subtitle === 'string' ? data.subtitle : '',
    essence: {
      whatIsIt: String(ess.whatIsIt || ess.arabicCompare || ''),
      whyLogic: String(ess.whyLogic || ess.resolution || ''),
      howToApply: String(ess.howToApply || ''),
      recipe: cleanRecipe,
      quickExampleEn:
        String(ess.quickExampleEn || '') ||
        firstExampleParts.map(p => p.text || '').join(' '),
      quickExampleAr:
        String(ess.quickExampleAr || '') ||
        String((examples[0] as Record<string, unknown>)?.arabic || ''),
      arabicCompare: String(ess.arabicCompare || ''),
      resolution: String(ess.resolution || ''),
      goldenRule: String(ess.goldenRule || 'ركز على وظيفة كل كلمة داخل الجملة.'),
    },
    tree: {
      pronounMatrix:
        treeObj.pronounMatrix && typeof treeObj.pronounMatrix === 'object'
          ? (treeObj.pronounMatrix as GrammarLesson['tree']['pronounMatrix'])
          : null,
      rootTitle: String(treeObj.rootTitle || data.title || 'تفرعات القاعدة'),
      branches: Array.isArray(treeObj.branches) ? treeObj.branches : [],
    },
    forms:
      data.forms && typeof data.forms === 'object'
        ? (data.forms as GrammarLesson['forms'])
        : null,
    anatomyDiagrams: Array.isArray(data.anatomyDiagrams) ? data.anatomyDiagrams : [],
    examples: examples as GrammarLesson['examples'],
    mistakes: Array.isArray(data.mistakes) ? (data.mistakes as GrammarLesson['mistakes']) : [],
    quiz: Array.isArray(data.quiz) ? (data.quiz as GrammarLesson['quiz']) : [],
    extraNotes: Array.isArray(data.extraNotes)
      ? (data.extraNotes as GrammarLesson['extraNotes'])
      : [],
    savedAt: typeof data.savedAt === 'string' ? data.savedAt : undefined,
  };
}

function clampPercent(value: unknown, fallback: number, min = 0, max = 100): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

function normalizeImageRegion(
  rawRegion: unknown,
  idx: number,
  totalSections: number
): ImageRegion {
  const slotHeight = Math.max(12, Math.floor(82 / Math.max(1, totalSections)) - 3);
  const defaultY = Math.min(82, 8 + idx * (slotHeight + 3));
  const fallback: ImageRegion = {
    x: 6,
    y: defaultY,
    width: 88,
    height: Math.min(slotHeight, 96 - defaultY),
  };

  if (!rawRegion || typeof rawRegion !== 'object') {
    return fallback;
  }
  const r = rawRegion as Record<string, unknown>;
  const hasAnyNumeric =
    Number.isFinite(Number(r.x)) ||
    Number.isFinite(Number(r.y)) ||
    Number.isFinite(Number(r.width)) ||
    Number.isFinite(Number(r.height));
  if (!hasAnyNumeric) return fallback;

  const x = clampPercent(r.x, fallback.x, 0, 90);
  const y = clampPercent(r.y, fallback.y, 0, 90);
  const width = clampPercent(r.width, fallback.width, 10, 100 - x);
  const height = clampPercent(r.height, fallback.height, 8, 100 - y);
  return { x, y, width, height };
}

export function normalizeImageDeepDiveItem(
  data: Record<string, unknown>,
  fallbackMode: ImageDeepDiveMode = 'deep_explain'
): ImageDeepDiveItem {
  if (!data || typeof data !== 'object') {
    throw new Error('هيكل JSON غير صالح للشرح الإضافي.');
  }

  const mode: ImageDeepDiveMode =
    data.mode === 'deep_explain' || data.mode === 'simpler' || data.mode === 'more_exercises'
      ? data.mode
      : fallbackMode;

  const extraExamples: ImageDeepDiveExample[] = Array.isArray(data.extraExamples)
    ? data.extraExamples
        .filter(item => item && typeof item === 'object')
        .map(item => {
          const ex = item as Record<string, unknown>;
          return {
            en: String(ex.en || ''),
            ar: String(ex.ar || ''),
            note: ex.note ? String(ex.note) : undefined,
          };
        })
        .filter(ex => ex.en || ex.ar)
    : [];

  const extraExercises: ImageExercise[] = Array.isArray(data.extraExercises)
    ? data.extraExercises
        .filter(item => item && typeof item === 'object')
        .map(item => {
          const ex = item as Record<string, unknown>;
          return {
            question: String(ex.question || ''),
            answer: String(ex.answer || ''),
            why: String(ex.why || ''),
          };
        })
        .filter(ex => ex.question || ex.answer)
    : [];

  const title = String(data.title || '').trim();
  const keyInsight = String(data.keyInsight || '').trim();
  const detailedExplanation = String(data.detailedExplanation || data.explanation || '').trim();
  const commonTrap = String(data.commonTrap || '').trim();

  if (!title && !keyInsight && !detailedExplanation && extraExamples.length === 0 && extraExercises.length === 0) {
    throw new Error('لم يتم العثور على محتوى شرح إضافي أو تمارين داخل كود JSON.');
  }

  return {
    id:
      typeof data.id === 'string' && data.id
        ? data.id
        : 'deep-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
    mode,
    title: title || 'شرح إضافي وعميق للصفحة',
    targetSectionLabel: data.targetSectionLabel ? String(data.targetSectionLabel) : undefined,
    keyInsight: keyInsight || undefined,
    detailedExplanation: detailedExplanation || undefined,
    commonTrap: commonTrap || undefined,
    extraExamples,
    extraExercises,
  };
}

export function normalizeImageLessonData(data: Record<string, unknown>): ImageRuleLesson {
  if (!data || typeof data !== 'object') {
    throw new Error('هيكل JSON غير صالح لدرس الصورة.');
  }

  const rawSections = Array.isArray(data.sections) ? data.sections : [];
  if (rawSections.length === 0) {
    throw new Error('لم يتم العثور على بطاقات شرح داخل حقل "sections" في كود JSON.');
  }

  const bridgeRaw = (data.prerequisiteBridge as Record<string, unknown>) || {};
  const sections: ImageSection[] = rawSections
    .map((sec, idx) => {
      const s = (sec as Record<string, unknown>) || {};
      const typeVal: ImageSection['type'] =
        s.type === 'rule' || s.type === 'example' || s.type === 'exercise'
          ? s.type
          : 'rule';
      const exercises: ImageExercise[] = Array.isArray(s.exercises)
        ? s.exercises
            .filter(ex => ex && typeof ex === 'object')
            .map(ex => {
              const e = ex as Record<string, unknown>;
              return {
                question: String(e.question || ''),
                answer: String(e.answer || ''),
                why: String(e.why || ''),
              };
            })
            .filter(e => e.question || e.answer)
        : [];

      return {
        order: typeof s.order === 'number' && Number.isFinite(s.order) ? s.order : idx + 1,
        label: String(s.label || `الجزء ${idx + 1}`),
        type: typeVal,
        region: normalizeImageRegion(s.region, idx, rawSections.length),
        cleanEnglishText: String(s.cleanEnglishText || ''),
        arabicTranslation: String(s.arabicTranslation || ''),
        explanation: String(s.explanation || ''),
        exercises,
      };
    })
    .sort((a, b) => a.order - b.order);

  const deepNotes: ImageDeepDiveItem[] = Array.isArray(data.deepNotes)
    ? data.deepNotes
        .filter(item => item && typeof item === 'object')
        .map(item => normalizeImageDeepDiveItem(item as Record<string, unknown>))
    : [];

  return {
    title: String(data.title || 'شرح صفحة القواعد'),
    detectedLevel: String(data.detectedLevel || 'غير محدد'),
    quickSummary: String(data.quickSummary || ''),
    prerequisiteBridge: {
      needed: Boolean(bridgeRaw.needed === true),
      parentRuleName: String(bridgeRaw.parentRuleName || ''),
      quickReminder: String(bridgeRaw.quickReminder || ''),
    },
    sections,
    deepNotes,
  };
}

export async function compressImageToDataUrl(
  srcUrl: string,
  maxDim = 1000,
  quality = 0.8
): Promise<string> {
  return new Promise(resolve => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      let w = img.naturalWidth || img.width;
      let h = img.naturalHeight || img.height;
      if (w > maxDim || h > maxDim) {
        if (w > h) {
          h = Math.round((h * maxDim) / w);
          w = maxDim;
        } else {
          w = Math.round((w * maxDim) / h);
          h = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(srcUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      try {
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      } catch {
        resolve(srcUrl);
      }
    };
    img.onerror = () => resolve(srcUrl);
    img.src = srcUrl;
  });
}

