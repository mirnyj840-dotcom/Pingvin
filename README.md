# Пингвин ОГЭ

Мобильное приложение для коротких занятий по математике и подготовки к ОГЭ. Веб-версия устанавливается на главный экран телефона и синхронизирует профиль и прогресс через Supabase.

## Где менять внешний вид

| Что | Файл |
| --- | --- |
| Цвета и темы | `artifacts/mobile/constants/themes.ts`, `artifacts/mobile/constants/colors.ts` |
| Главный экран и карточки | `artifacts/mobile/app/(tabs)/index.tsx`, `artifacts/mobile/components/PenguinCareCard.tsx` |
| Изображение пингвина | `artifacts/mobile/assets/images/penguin-mascot-3d.png` |
| Как изображение показывается в интерфейсе | `artifacts/mobile/components/Mascot.tsx` |
| Теория и задания от преподавателей | `artifacts/mobile/data/curriculum.ts` |

Цвета и расположение элементов задаются компонентами React Native. Файл в `assets/images` отвечает за сам рисунок персонажа; движение и оформление задаются кодом компонента. Учебные материалы лежат отдельно от оформления.

## Запуск

Нужны Node.js 22 и pnpm. После установки зависимостей приложение можно запустить командой:

```bash
pnpm --filter @workspace/mobile run dev
```

Команда использует переменные Supabase из Replit. Для другого окружения запусти `node artifacts/mobile/scripts/load-public-env.js`: скрипт создаст локальный `artifacts/mobile/.env.local` из публичных настроек в `.replit`.

Проверка типов и сборка для браузера:

```bash
pnpm --filter @workspace/mobile run typecheck
pnpm --filter @workspace/mobile run build:web
```

## Публикация

Workflow `.github/workflows/publish-pwa.yml` собирает веб-приложение при изменениях в `main` и публикует его через GitHub Pages. После первого запуска workflow страница будет доступна по адресу `https://mirnyj840-dotcom.github.io/Pingvin/`.

Для регистрации и сброса пароля адрес GitHub Pages нужно добавить в Supabase Auth URL Configuration: основной адрес страницы и разрешённый redirect `https://mirnyj840-dotcom.github.io/Pingvin/**`.

На телефоне открой ссылку в браузере и выбери «Добавить на главный экран».
