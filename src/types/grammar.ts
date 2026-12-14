export type GrammarRole = 'subj' | 'aux' | 'verb' | 'obj' | 'prep';

export type ExplanationMode = 'dilemma' | 'rule';
export type ExplanationDepth = 'zero' | 'medium' | 'deep';
export type RoomView = 'portal' | 'grammar' | 'image';
export type FollowupType = 'more_questions' | 'simpler' | 'branch_question';

export interface RecipeStep {
  num: string;
  role: GrammarRole;
  label: string;
  optional?: boolean;
  optNote?: string;
}

export interface StudentDrill {
  stage: string;
  en: string;
  ar?: string;
}

export interface LessonRecipe {
  type: 'linear' | 'two_blocks' | 'choice';
  title?: string;
  steps?: RecipeStep[];
  block1Title?: string;
  block1Steps?: RecipeStep[];
  connector?: string;
  block2Title?: string;
  block2Steps?: RecipeStep[];
  studentDrills?: StudentDrill[];
}

export interface LessonEssence {
  whatIsIt: string;
  whyLogic: string;
  howToApply: string;
  recipe: LessonRecipe | null;
  quickExampleEn: string;
  quickExampleAr: string;
  arabicCompare: string;
  resolution: string;
  goldenRule: string;
}

export interface PronounMatrix {
  singularLabel?: string;
  singularForm?: string;
  singularNote?: string;
  pluralLabel?: string;
  pluralForm?: string;
  pluralNote?: string;
}

export interface TreeBranch {
  badge: string;
  formula?: string;
  explanation: string;
  exampleEn: string;
  exampleAr: string;
}

export interface LessonTree {
  pronounMatrix: PronounMatrix | null;
  rootTitle: string;
  branches: TreeBranch[];
}

export interface SentenceFormItem {
  en: string;
  ar: string;
}

export interface LessonForms {
  affirmative?: SentenceFormItem;
  negative?: SentenceFormItem;
  question?: SentenceFormItem;
}

export interface AnatomyToken {
  word: string;
  role: GrammarRole;
  roleLabel?: string;
  subNote?: string;
}

export interface AnatomyArrow {
  from: number;
  to: number;
  label?: string;
  color?: string;
}

export interface AnatomyDiagramData {
  label: string;
  tokens: AnatomyToken[];
  arrows: AnatomyArrow[];
}

export interface ExamplePart {
  text: string;
  role: GrammarRole;
}

export interface LessonExample {
  parts: ExamplePart[];
  arabic: string;
  why: string;
}

export interface LessonMistake {
  wrong: string;
  right: string;
  reason: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ExtraNote {
  title: string;
  directVerdict?: string;
  keyDifference?: string;
  quickTest?: string;
  explanation?: string;
}

export interface GrammarLesson {
  id: string;
  mode: ExplanationMode;
  ruleNameEn: string;
  ruleNameAr: string;
  signalWords: string[];
  title: string;
  subtitle: string;
  essence: LessonEssence;
  tree: LessonTree;
  forms: LessonForms | null;
  anatomyDiagrams: AnatomyDiagramData[];
  examples: LessonExample[];
  mistakes: LessonMistake[];
  quiz: QuizQuestion[];
  extraNotes: ExtraNote[];
  savedAt?: string;
  type?: 'grammar';
}

export interface SavedImageLesson {
  type: 'image_lesson';
  id: string;
  title: string;
  imageName: string;
  imageUrl: string;
  imageLesson: ImageRuleLesson;
  savedAt: string;
}

export type SavedLibraryItem = GrammarLesson | SavedImageLesson;

export interface FollowupPayload {
  followupType: FollowupType;
  noteTitle?: string;
  directVerdict?: string;
  keyDifference?: string;
  quickTest?: string;
  explanation?: string;
  extraExamples?: LessonExample[];
  quiz?: QuizQuestion[];
}

/* --- Image & Rule Room Types --- */

export interface PrerequisiteBridge {
  needed: boolean;
  parentRuleName: string;
  quickReminder: string;
}

export interface ImageExercise {
  question: string;
  answer: string;
  why: string;
}

export interface ImageRegion {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ImageSection {
  order: number;
  label: string;
  type: 'rule' | 'example' | 'exercise';
  region: ImageRegion;
  cleanEnglishText: string;
  arabicTranslation: string;
  explanation: string;
  exercises: ImageExercise[];
}

export type ImageDeepDiveMode = 'deep_explain' | 'simpler' | 'more_exercises';

export interface ImageDeepDiveExample {
  en: string;
  ar: string;
  note?: string;
}

export interface ImageDeepDiveItem {
  id: string;
  mode: ImageDeepDiveMode;
  title: string;
  targetSectionLabel?: string;
  keyInsight?: string;
  detailedExplanation?: string;
  commonTrap?: string;
  extraExamples: ImageDeepDiveExample[];
  extraExercises: ImageExercise[];
}

export interface ImageRuleLesson {
  title: string;
  detectedLevel: string;
  quickSummary: string;
  prerequisiteBridge: PrerequisiteBridge;
  sections: ImageSection[];
  deepNotes: ImageDeepDiveItem[];
}

export interface BidiSegment {
  type: 'text' | 'chip';
  value: string;
}
