# ReviewWarden

**English:** ReviewWarden is an owner-controlled AI agent that turns a coordinated fake-review incident into a reviewable evidence pack. This public repository contains a sanitized technical and documentary snapshot; it is not a production deployment.

**Русский:** ReviewWarden — AI-агент, который превращает инцидент с фейковыми отзывами в проверяемый пакет доказательств. Решение всегда остаётся за владельцем бизнеса. Репозиторий содержит очищенный технический и документальный снимок проекта, а не production-развёртывание.

## Публичные материалы

- Pitch v08: https://vimeo.com/1255731713/3c46dc351a
- Guided judge demo: https://app.reviewwarden.tech/judge
- Доступ к judge demo предоставляется отдельно. Коды доступа и credentials в репозитории не хранятся.

## Что делает агент

1. Получает отзывы и контекст инцидента.
2. Проверяет входные данные и рассчитывает сигналы детерминированным кодом.
3. Получает объяснения модели и альтернативные объяснения.
4. Проверяет результаты модели кодом и отделяет complaint-eligible, needs_review и protected reviews.
5. Формирует incident, двухстраничный PDF с evidence и нейтральным проектом обращения, а также SHA-256 итоговых binary bytes.
6. Останавливается и ждёт решения владельца. Владелец вручную подаёт обращение; агент не выполняет внешние действия.

Текущий прототип — **fixed single-business fictional demo**. Это не production multi-tenant система.

## Архитектура

- **RS-10:** scheduled/judge intake, batches, aggregation и run log.
- **RS-90:** опубликованный model prompt и assessment.
- **RS-06:** judge response и evidence PDF.
- **RS-20:** owner Telegram workflow, approval/reject и action journal.
- **NocoDB:** fictional reviews, incidents, settings и run_log.
- **Node middleware + Caddy:** защищённый judge endpoint, daily limit и HTTPS.
- **Lovable Owner Console:** read-only owner interface с отдельным доступом.

## Доказательства и проверки

- Live appeal control `[демонстрационный ID]`: двухстраничный evidence + neutral Draft platform appeal PDF; SHA-256 `см. SHA256SUMS.txt`.
- Strict model suite: 6/6 существующих assertions. Это не общий процент надёжности.
- Local technical checks: 95/95 + 2 syntax PASS. Это не end-to-end success rate.
- Шесть внешних пользователей успешно прошли fictional guided demo. Это не шесть клиентов, не paid pilots и не доказательство реальной рыночной ценности.
- Полный judge flow в инкогнито и полный A/V Vimeo подтверждены Katy 16.12.2026.

## Важные ограничения

- `Platform outcome: NOT_OBSERVED`; внешняя жалоба не отправлялась.
- Нет завершённого paid pilot, оплаты или подтверждённой выручки.
- 58 секунд owner review — один измеренный случай, не средняя экономия времени.
- Approval callback idempotency, binding решения к конкретному evidence hash и recovery после replay/restart/lost response требуют отдельной проверки; они не заявляются как завершённые.
- Manual baseline и isolated restore остаются OPEN.
- Идентификаторы разных демонстрационных инцидентов не смешиваются.

## Структура

- `docs/` — актуальная техническая документация и выбранные sanitized evidence.
- `workflows/` — sanitized n8n workflow snapshots без credentials и production identifiers.
- `lib/` — общие semantic comparison и flat judge response helpers.
- `tests/` — локальные проверки и fixtures без сетевых или production-действий.

Команды offline-проверки:

```bash
node tests/test-workflow-semantics.js
node tests/test-judge-response.js
```

## Безопасность публикации

В репозиторий не входят `.env`, credentials, access codes, chat/actor IDs, внутренние hosts, production backups, browser profiles, raw recordings, персональные таблицы или секреты. Публичная история создана заново и не содержит историю приватного репозитория.

Maintainer: Katy Klochkova.

---

## Задача и статус

Конкурсный прототип помогает владельцу систематизировать признаки подозрительных отзывов и собрать проверяемые материалы для последующего человеческого решения. Репозиторий содержит специально очищенный технический снимок, а не полноценное production-развёртывание.

## Демонстрация и воспроизведение

Архитектура, документация, допустимые публичные демонстрационные материалы и результаты проверок описаны выше. Offline-проверки воспроизводятся двумя указанными Node.js-командами (не требуют отправки внешних обращений). Доступ к управляемому демо ограничен; не использовать реальные данные и не публиковать коды доступа. Ограничения и ранее проведённые проверки автора сохранены; ревизия README не является новым end-to-end тестом или подтверждением коммерческого внедрения.

## Связь с автором

[Профиль автора](https://github.com/Katy-Klochkova)
