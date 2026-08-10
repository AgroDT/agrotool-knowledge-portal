# План реализации

План организован по этапам и не содержит календарных оценок. Следующий этап
начинается после выполнения критериев выхода предыдущего либо после явного
документированного решения о параллельной работе.

> Исторические этапы ниже описывают первую стабильную реализацию v1/v2. План
> следующей major-итерации «Карта и доказательства» утверждён отдельно в
> `PORTAL_VNEXT_IMPLEMENTATION_PLAN_20260807.md`. Он сохраняет выполненную
> основу, не изменяет immutable v2 release и использует WP0–WP8 и отдельный
> production v3 gate.

> После независимого аудита production v3 дальнейшая работа выполняется по
> `PORTAL_V3_REMEDIATION_PLAN_20260810.md`. Data release v3 остаётся immutable
> stable, а UI проходит отдельный путь beta → accepted stable.

## Этап 0. Принятие технического задания

Задачи:

- проверить согласованность всех документов;
- сверить baseline с приватным HEAD;
- закрепить `public/data/releases`, публичную сущность Source и двухкоммитный
  release protocol;
- связать требования с этапами и проверками в `REQUIREMENTS_TRACEABILITY.md`;
- подтвердить границы лицензирования и публикации.

Результат:

- утверждённое ТЗ;
- чистый публичный `main`;
- зафиксированный исходный commit корпуса.

Критерий выхода: реализация не требует незафиксированного продуктового решения.

## Этап 1. Bootstrap публичного портала

Задачи:

- создать feature branch;
- зафиксировать Node 24.18.0, npm 11.18.0, Astro 7.1.4 и `package-lock.json`;
- отложить Cytoscape.js 3.34.0 до этапа интерактивных графов;
- создать минимальную Astro-структуру;
- настроить `ru`, `en`, `es`, `zh-Hans`;
- добавить тестовый build и базовые quality scripts;
- добавить лицензионные файлы и notices.

Результат: пустой научно, но воспроизводимо собираемый мультиязычный сайт.

Критерий выхода: clean clone устанавливается по lockfile, тестируется и
собирается без приватных данных.

## Этап 2. Публичные схемы и fixture

Задачи:

- реализовать JSON Schema для сущностей контракта, включая Source;
- определить CSV и GraphML mappings;
- создать малый синтетический fixture без реальных private данных;
- реализовать referential-integrity и denylist tests;
- реализовать manifest/checksum validator.

Результат: портал и тесты понимают контракт до подключения корпуса.

Критерий выхода: synthetic release проходит все критические gates, а намеренно
опасные поля отклоняются.

## Этап 3. Экспортёр приватного корпуса

Этот этап выполняется в приватном репозитории отдельным commit.

Задачи:

- добавить канонические схемы person relations, groups, memberships,
  organizations и topics;
- реализовать allowlist-first exporter;
- реализовать evidence paraphrase/redaction layer;
- исключить unresolved, emails, raw paths и закрытые тела;
- записать license/provenance class;
- проверить byte-stable rebuild;
- создать первый локальный public package без отправки.

Результат: проверенный release candidate package.

Критерий выхода: package проходит приватные и публичные validators и его diff
проверен на утечки.

## Этап 4. Научный графовый конвейер

Выполняется в приватном репозитории.

Задачи:

- построить авторства и дробные coauthor weights;
- извлечь кандидаты академических/проектных/организационных отношений;
- сформировать иерархический topic vocabulary;
- выполнить отдельные graph layers;
- выполнить Louvain/Leiden multi-seed и sensitivity runs;
- построить consensus и динамические периоды;
- создать group hypotheses без фамилий;
- автоматически проверить названия;
- сформировать diagnostics и public summaries.

Результат: воспроизводимые graph projections и рабочие гипотезы.

Критерий выхода: одинаковый input/config даёт одинаковый assignment; каждая
публичная группа проходит базовый evidence gate.

## Этап 5. Каркас пользовательского опыта

Задачи:

- реализовать общую навигацию и layout;
- главную страницу с обзором;
- methodology, limitations, downloads и correction pages;
- language switch и видимые translation statuses;
- доступные компоненты фильтров и карточек.

Результат: понятный путь от обзора к данным.

Критерий выхода: страницы доступны клавиатурой и имеют полноценный контент без
интерактивного графа.

## Этап 6. Каталоги и карточки

Задачи:

- каталог/карточки works;
- каталог/карточки persons;
- groups и group versions;
- topics/components;
- organizations;
- статический поиск и shareable filters;
- evidence summaries.

Результат: весь публичный набор исследуется без графа.

Критерий выхода: count и связи совпадают с manifest, скрытые статусы не
просачиваются в default view.

## Этап 7. Интерактивные графы

Задачи:

- интегрировать Cytoscape.js как client island;
- реализовать четыре режима;
- default A+B verified;
- C/D/provisional/peripheral toggles;
- множественные segmented outlines и focus mode;
- временной slider и named stages;
- в рамках принятого ADR-0003 — отдельные evidence-backed узлы исторических этапов,
  их статические карточки и выбор по стабильному ID;
- синхронизированную таблицу и keyboard flow;
- URL state;
- видимые method/filter/version annotations.

Результат: интерактивное и воспроизводимое исследование сети.

Критерий выхода: интерактивный и табличный результаты совпадают на тестовых
проекциях; rankings отсутствуют.

## Этап 8. Маршруты и статические графы

Задачи:

- реализовать пять начальных маршрутов;
- связать шаги с evidence и entity pages;
- генерировать SVG/PNG;
- добавить alt/long descriptions;
- проверить маршруты на четырёх локалях с fallback.

Результат: объяснительный слой для смешанной аудитории.

Критерий выхода: каждый маршрут воспроизводим по release version и доступен без
canvas interaction.

## Этап 9. Публичные выгрузки

Задачи:

- опубликовать JSON/CSV/GraphML;
- схемы и data dictionary;
- checksums;
- changelog;
- страницу версии и происхождения;
- cross-format tests.

Результат: переиспользуемый публичный исследовательский набор.

Критерий выхода: форматы согласованы по ID, count и ключевым значениям.

## Этап 10. Исправления и управление

Задачи:

- подключить Issue templates;
- добавить ссылки «предложить исправление»;
- описать private editorial workflow;
- определить labels и close reasons;
- проверить, что Issue не меняет scientific data автоматически.

Результат: прозрачный контролируемый feedback loop.

Критерий выхода: Issue создаётся со stable IDs и evidence warning, не меняет
scientific data автоматически и может быть связан с будущим release. Полный
внешний correction cycle не является gate публичного проекта.

## Этап 11. CI и GitHub Pages

Задачи:

- pull-request quality workflow;
- public data validation workflow;
- Pages build/deploy workflow;
- protected release environment;
- secret and dependency checks;
- проверить project base URL;
- документировать границу внешнего canonical input, не настраивая и не вызывая
  private repository или GitLab из public-задачи;
- реализовать deterministic public-only derivation из immutable stable release;
- не использовать outbound, GitHub App, PAT, deploy key или producer credential.

Результат: воспроизводимая публикация по явному commit/release.

Критерий выхода: failing gate не публикует Pages; public CI не имеет private
credential; public-only derivation проходит double-build, checksums, branch
protection и required checks.

## Этап 12. Первая стабильная версия

Задачи:

- выполнить полный acceptance checklist ТЗ;
- зафиксировать known limitations;
- создать версию `<semver>+<date>`;
- добавить payload первым bounded commit и записать его SHA в manifest вторым
  metadata-only commit;
- создать GitHub Release;
- проверить публичные ссылки, artifacts и checksums;
- сохранить отчёт воспроизводимости.

Результат: стабильный портал и публичный data release.

Критерий выхода: все 16 критериев раздела 16 ТЗ выполнены либо исключение явно
утверждено и отражено как ограничение версии.

## Порядок репозиторных изменений

- Код портала и public validators коммитятся в GitHub repository.
- Канонические scientific records принадлежат внешнему allowlist producer;
  автоматизированный участник public repository не читает и не изменяет его.
- Representation-only schemas, graph projections и static alternatives могут
  строиться локально из immutable public release без добавления scientific facts.
- Commits не смешиваются и взаимно ссылаются через release manifest.
- Generated public release обновляется отдельным bounded commit/PR.
