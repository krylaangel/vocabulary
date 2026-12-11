<!-- BEGIN:nextjs-agent-tenses -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-tenses -->

## База даних (MongoDB / Mongoose)

- **Ізоляція та індекси `Word`:** будь-який запит до колекції `Word` обов'язково має містити `userId` першою умовою фільтра.
- У моделі `Word` налаштовані складені індекси:
  - `{ userId: 1, status: 1 }` — для загальної статистики на головній сторінці / у профілі та вибірки слів у швидку сесію «На 3 хвилини».
  - `{ userId: 1, topics: 1, status: 1 }` — для списку слів усередині теми, прогрес-барів за темами та фільтрації за статусом вивчення.
- Під час додавання нових запитів із фільтрацією чи сортуванням (наприклад, `nextReviewAt` для SM-2) спершу перевіряти, чи покриваються вони наявними індексами.
  Поле normalizedWord у Word заповнюється автоматично через pre('validate') (trim + єдиний пробіл + lowercase). Для перевірки дублів та швидкого пошуку використовувати normalizedWord разом з індексом { userId: 1, normalizedWord: 1 }, а не $regex по word.
## Архітектура словника та база даних

- **Єдине джерело констант:** усі enum-значення для слів (`WORD_LEVELS`, `PARTS_OF_SPEECH`, `WORD_STATUSES`, `ALLOWED_WORD_UPDATE_FIELDS`, `DEFAULT_TOPIC_COLOR`, `MAX_WORDS_IMPORT_BATCH`) зберігаються в `lib/constants/vocabulary.ts`. Не дублювати їх вручну в моделях, Zod-схемах чи компонентах.
- **Ізоляція та індекси `Word` і `Topic`:**
  - Будь-який запит до `Word` або `Topic` обов'язково містить `userId` першою умовою фільтра.
  - Перед прив'язкою слова до тем (`topics`) завжди перевіряти через `Topic.countDocuments({ _id: { $in: topicIds }, userId })`, що всі теми належать поточному користувачу.
  - У `Word` налаштовані складені індекси `{ userId: 1, normalizedWord: 1 }`, `{ userId: 1, status: 1 }` та `{ userId: 1, topics: 1, status: 1 }`.
  - У `Topic` увімкнено `timestamps: true` (`updatedAt` для сортування активних тем) та унікальний індекс `{ userId: 1, normalizedTitle: 1 }`.
- **Нормалізація рядків:**
  - Поля `normalizedWord` у `Word` та `normalizedTitle` у `Topic` заповнюються автоматично через `pre('validate')` при `create` / `save`.
  - При `findOneAndUpdate` або `insertMany` хук `pre('validate')` не спрацьовує — обов'язково оновлювати `normalizedWord` / `normalizedTitle` вручну через хелпер нормалізації.
  - Для пошуку використовувати `normalizedWord` з екрануванням спецсимволів (`escapeRegex`), а не сирий `$regex` по `word`.
- **Узгодженість статусів:** статус вивченого слова у моделі, сервісі, словниках (`ua.json` / `en.json`) та UI називається `'known'` (не `'learned'`).
## Архітектура словника та UI-компоненти

- **Єдине джерело констант:** усі enum-значення та списки (`WORD_LEVELS`, `PARTS_OF_SPEECH`, `WORD_STATUSES`, `ALLOWED_WORD_UPDATE_FIELDS`, `DEFAULT_TOPIC_COLOR`, `TOPIC_ICON_PRESETS`, `DEFAULT_ICON`, `MAX_WORDS_IMPORT_BATCH`) зберігаються в `lib/constants/vocabulary.ts`. Не дублювати їх у моделях, Zod-схемах чи компонентах.
- **Ізоляція та індекси `Word` і `Topic`:**
  - Будь-який запит до `Word` або `Topic` обов'язково містить `userId` першою умовою фільтра.
  - Перед прив'язкою слова до тем (`topics`) перевіряти через `Topic.countDocuments({ _id: { $in: topicIds }, userId })`, що всі теми належать поточному користувачу.
  - У `Word` налаштовані складені індекси `{ userId: 1, normalizedWord: 1 }`, `{ userId: 1, status: 1 }` та `{ userId: 1, topics: 1, status: 1 }`.
  - У `Topic` увімкнено `timestamps: true` (`updatedAt`) та унікальний індекс `{ userId: 1, normalizedTitle: 1 }`.
- **Нормалізація рядків:**
  - Поля `normalizedWord` у `Word` та `normalizedTitle` у `Topic` заповнюються автоматично через `pre('validate')` при `create` / `save`.
  - При `findOneAndUpdate` або `insertMany` хук `pre('validate')` не спрацьовує — обов'язково оновлювати `normalizedWord` / `normalizedTitle` вручну через `normalizeString`.
  - Для пошуку використовувати `normalizedWord` з екрануванням спецсимволів (`escapeRegex`).
- **Узгодженість статусів:** статус вивченого слова у моделі, сервісі, словниках та UI називається `'known'` (не `'learned'`).
- **UI та декомпозиція форм:**
  - Іконки тем зберігаються як ключі з `TOPIC_ICON_PRESETS` (рендеряться через `TopicBadge` та обираються через `IconPicker`), зі зворотною сумісністю для старих емодзі.
  - Складну логіку форм (стейт, Zod-валідацію, виклик Server Actions) виносити в кастомні хуки (`lib/hooks/useTopicForm.ts`, `lib/hooks/useWordForm.ts`), залишаючи в компонентах лише розмітку.
