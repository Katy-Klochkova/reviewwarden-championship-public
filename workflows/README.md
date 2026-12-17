# Sanitized workflow snapshots

Эти JSON-файлы показывают архитектуру и код ReviewWarden, но **не предназначены для production import или apply**.

Перед публикацией:

- удалены credentials, sharing metadata, pin/static data и duplicated activeVersion;
- production workflow/version/webhook IDs заменены placeholders;
- chat/actor IDs заменены placeholders;
- webhook paths обезличены;
- local NocoDB endpoint обозначен как `localhost`;
- `active=false` для каждого snapshot.

Состав:

- `RS-10.sanitized.json` — 23 nodes;
- `RS-90.sanitized.json` — 11 nodes;
- `RS-06.sanitized.json` — 17 nodes;
- `RS-20.sanitized.json` — 23 nodes.

Исходные файлы остались в приватном проекте без изменений. Не пытайтесь восстановить production credentials или выполнить live apply на основе этих публичных snapshots.
