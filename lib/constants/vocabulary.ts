export const WORD_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;

export const PARTS_OF_SPEECH = [
    'noun',
    'verb',
    'adjective',
    'adverb',
    'pronoun',
    'preposition',
    'conjunction',
    'phrase',
    'other',
] as const;

export const WORD_STATUSES = ['new', 'learning', 'known'] as const;

export const ALLOWED_WORD_UPDATE_FIELDS = [
    'word',
    'transcription',
    'meanings',
    'level',
    'topics',
    'isFavorite',
    'status',
] as const;

export const MAX_WORDS_IMPORT_BATCH = 300;
export const DEFAULT_TOPIC_COLOR = '#6d28d9';
export const DEFAULT_WORD_COLOR = "#3b82f6"
// Готові Set для миттєвих перевірок в API-роутах
export const WORD_LEVELS_SET = new Set<string>(WORD_LEVELS);
export const PARTS_OF_SPEECH_SET = new Set<string>(PARTS_OF_SPEECH);
export const WORD_STATUSES_SET = new Set<string>(WORD_STATUSES);
export const ALLOWED_WORD_UPDATE_FIELDS_SET = new Set<string>(
    ALLOWED_WORD_UPDATE_FIELDS
);

// Автоматично виведені TypeScript-типи (не треба дублювати вручну)
export type WordLevel = (typeof WORD_LEVELS)[number];
export type PartOfSpeech = (typeof PARTS_OF_SPEECH)[number];
export type WordStatus = (typeof WORD_STATUSES)[number];
export const TOPIC_ICON_PRESETS = [
    'book',
    'plane',
    'briefcase',
    'code',
    'film',
    'utensils',
    'chat',
    'home',
    'globe',
    'graduation',
] as const;
export type TopicIconName = (typeof TOPIC_ICON_PRESETS)[number];
export const DEFAULT_ICON: TopicIconName = 'book';
const TOPIC_ICON_SET = new Set<string>(TOPIC_ICON_PRESETS);

export function isTopicIconName(value?: string): value is TopicIconName {
    return Boolean(value && TOPIC_ICON_SET.has(value));
}