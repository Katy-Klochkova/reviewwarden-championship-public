# Offline tests

Требуется Node.js. Зависимости и network access не нужны.

Из корня репозитория:

```bash
node tests/test-workflow-semantics.js
node tests/test-judge-response.js
```

Ожидаемый результат:

- `PUBLIC OFFLINE COMPARATOR TEST PASS`, 11 tests;
- `PUBLIC OFFLINE JUDGE RESPONSE TEST PASS`, 12 tests.

Это небольшой публичный offline-набор, а не воспроизведение полного внутреннего протокола 23/23 comparator checks или 13/13 deployment harness checks. Тесты не выполняют API-запросы, network writes, Telegram/owner actions или production apply.

`lib/workflow-semantics.js` проверяет semantic workflow comparison: nodes сопоставляются по unique ID, object-key order игнорируется, credentials/connections/settings/active/webhook IDs проверяются отдельно, missing/extra/duplicate IDs отклоняются.

`lib/judge-response.js` проверяет flat judge response, включая `judge_run_id`, evidence URL/SHA-256, included/excluded/protected IDs, counts и owner/no-submit labels.
