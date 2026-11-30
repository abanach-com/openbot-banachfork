# [OFF-06][P0] Katalog kont i modeli oraz dobór konfiguracji do zadania

## Cel

Lider samodzielnie dobiera dostawcę, dozwolone konto, model i obsługiwany poziom rozumowania wykonawcy. Decyzja ma wynikać z wymagań zadania i rzeczywiście dostępnych zasobów. Użytkownik zachowuje kontrolę nad konfiguracją głównego szefa oraz zasadami korzystania z kont.

## Stan obecny i planowany

Istniejące `model-tools.ts` opisuje modele, obsługiwane poziomy rozumowania i metadane kont, a `profile-tools.ts` aktualizuje profile. Aplikacja ma również pule kont i obsługę limitów. Planowany jest wybór powiązany z konkretnym zadaniem i zakresem biura, z trwałym zapisem decyzji. Nie należy utożsamiać zmiany profilu agenta z bezpieczną zmianą konfiguracji wszystkich jego równoległych wątków.

## Zakres

- Udostępnić liderowi katalog kont dopuszczonych dla biura, ich stany oraz modele rzeczywiście dostępne na danym koncie.
- Zachować identyfikatory i etykiety kont bez tokenów, kluczy i prywatnych katalogów uwierzytelniania.
- Uwzględnić kompletność, aktualność i błędy odczytu katalogu; skrócona lista z `omittedModels` nie jest pełną listą zasobów.
- Oddzielić konfigurację domyślną profilu od konfiguracji uruchomienia zadania.
- Zapisać wybranego dostawcę, konto, model, poziom rozumowania, wymagane możliwości i zwięzły powód decyzji.
- Dobierać zasoby według rodzaju pracy, trudności, jakości poprzedniego wyniku, terminu i dostępnego budżetu. Wzrost poziomu rozumowania wymaga uzasadnienia zadaniem.
- Zmieniać konfigurację na granicy tury lub etapu z zapisanym przekazaniem kontekstu.
- Obsłużyć dopuszczone konfiguracje zapasowe, kolejkę i współdzielone limity kont bez przełączania globalnego logowania innych agentów.

## Kryteria akceptacji

- [ ] Nazwy takie jak Luna i Terra oraz poziomy „niski” i „ultra” pochodzą z katalogu, bez obowiązkowej listy zaszytej w rolach.
- [ ] Nieobsługiwany poziom rozumowania i model niedostępny na wybranym koncie są odrzucane przed uruchomieniem.
- [ ] Wyłączony provider i konto wymagające logowania mają czytelny stan.
- [ ] Nieznany limit jest prezentowany jako nieznany, bez obietnicy nieograniczonego użycia.
- [ ] Zmiana konfiguracji zadania nie zmienia modelu głównego szefa ani niepowiązanych zadań.
- [ ] Przełączenie providera zachowuje tożsamość agenta, rezultaty i dostęp do historii potrzebnej zadaniu.
- [ ] Kilku liderów korzystających z tego samego konta respektuje wspólne ograniczenia.
- [ ] Błąd chwilowego odczytu nie usuwa po cichu zapisanej konfiguracji.

## Zależności

Wymaga [OFF-02](OFF-02.md) i [OFF-05](OFF-05.md). Izolację konfiguracji wykonania zapewnia [OFF-07](OFF-07.md), a współdzielone rezerwacje i budżety [OFF-11](OFF-11.md). Trwały wybór na etapie workflow jest integrowany w [OFF-09](OFF-09.md).

## Miejsca integracji

- `src/backend/agent/model-tools.ts`, `src/backend/agent/model-catalog.ts`, `src/backend/agent/profile-tools.ts` — katalog i walidacja.
- `src/backend/agent/provider-accounts.ts`, `src/backend/agent/provider-account-store.ts`, `src/backend/agent/provider-account-pool.ts` — konta i pule.
- `src/backend/agent/usage-limit-gate.ts`, `src/backend/agent/thread-lifecycle.ts`, `src/backend/agent/drain-scheduler.ts` — dostępność i uruchamianie.
- `packages/contracts/src/team-protocol/provider-account-models-v1.ts` i `packages/contracts/src/team-protocol/reasoning-efforts-v1.ts` — istniejące kontrakty, których wydanej semantyki nie zmieniamy.

## Testy i dowody

Oprzeć scenariusze na wzorcu `scripts/agent-profile-accounts-e2e.ts`. Kontrolowany provider powinien zwracać różne modele dla dwóch kont, niepełny katalog, nieobsługiwany effort, wygaśnięte logowanie i nieznane zużycie. Sprawdzić zmianę na kolejną turę oraz brak wpływu na równoległego agenta. Raport rozróżnia proponowaną, zaakceptowaną i rzeczywiście używaną konfigurację.
