# softy

Frontend личных чатов на React, TypeScript и Vite.

После запуска backend укажите его адрес в `APP_API_URL` в локальном `.env`. В текущем проекте клиент Orval генерируется из OpenAPI на порту 8001.

```sh
pnpm install
pnpm api
pnpm dev
```

Войдите в softy, введите email зарегистрированного собеседника и откройте чат. Переписка обновляется через Socket.IO. Enter отправляет сообщение, Shift+Enter добавляет новую строку. Подсказку AI можно принять кнопкой под полем сообщения. Настройки Ollama описаны в документации backend.

```sh
pnpm lint
pnpm exec tsc -b
pnpm build
```
