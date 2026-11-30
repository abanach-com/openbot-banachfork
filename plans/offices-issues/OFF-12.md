# [OFF-12][P0] Migracja istniejących zespołów, rollout i pełne scenariusze E2E

**Zgłoszenie GitHub:** [#13](https://github.com/abanach-com/openbot-banachfork/issues/13)

**Plan nadrzędny:** https://github.com/abanach-com/openbot-banachfork/issues/1

**Status:** zaplanowane do implementacji.

## Cel

Wprowadzić biura do istniejącego OpenBot z zachowaniem agentów, rozmów, plików, konfiguracji i tożsamości użytkownika. Potwierdzić cały przebieg od wyboru głównego szefa do odebrania pracy zespołu, także po restarcie i na dołączonym serwerze. Dokumentacja oraz status produktu muszą wyraźnie oddzielać wdrożony zakres od planowanych etapów.

## Stan obecny i planowany

Użytkownik ma już agentów, foldery, kanały i zadania. Nowy store biur jest oddzielnym fundamentem konfiguracji i nie migruje automatycznie tych danych. Repozytorium posiada mechanizmy transferu instancji, migracje bazy, klienta zdalnego oraz harnessy E2E. Ten etap definiuje import organizacji do biur, zgodność wersji i całościowy odbiór. Obecność planu, ikony albo przechodzącego testu store nie oznacza ukończenia autonomicznych biur.

## Zakres

- Wybrać istniejącego agenta jako głównego szefa bez odtworzenia jego profilu i historii.
- Zapewnić ręczne przypisywanie dotychczasowych agentów do biur i kontrolowane wykorzystanie istniejących sekcji jako propozycji organizacji.
- Zachować stabilne identyfikatory, materiały, ustawienia kont, modele i konwersacje. Nie usuwać nieprzypisanych agentów.
- Odróżniać faktyczne usunięcie agenta od niedostępności hosta lub niepełnej listy dostępnych agentów.
- Uwzględnić eksport, import i przeniesienie instancji oraz mapowanie nowych identyfikatorów.
- Zachować 60-dniowe okno obsługi wydań i istniejące kontrakty. Host bez capability obsługuje dotychczasową pracę.
- Wprowadzać kolejne etapy z jawnymi warunkami gotowości: store, transport, UI, granty, izolacja, autonomia, review i nadzór.
- Opisać użycie funkcji, znaczenie ról, wybór szefa, dostępność providerów i rzeczywiste ograniczenia sandboxów.

## Kryteria akceptacji

- [ ] Wskazanie istniejącego szefa zachowuje jego rozmowy i konfigurację wybraną przez użytkownika.
- [ ] Przypisanie zespołu do biura nie zmienia plików i historii agentów poza jawnie opisanym zakresem migracji.
- [ ] Jeden agent może być członkiem kilku biur; przydziały wykonawcze v1 pozostają izolowane.
- [ ] Uszkodzona lub nowsza konfiguracja nie jest nadpisywana pustym katalogiem.
- [ ] Transfer instancji zachowuje lub prawidłowo mapuje biura, członków i wybór szefa; ograniczenia formatu są jawne.
- [ ] Desktop lokalny, desktop dołączony, web i natywny mobile przechodzą właściwe scenariusze.
- [ ] Scenariusz całościowy obejmuje dwa biura, utworzenie specjalisty, dobór konfiguracji, konsultację, review, poprawkę i odbiór.
- [ ] Restart, brak modelu, konflikt zapisu i utrata dostępu mają sprawdzone zachowanie.
- [ ] Zatrzymanie jednego biura pozostawia drugie działające i nie odradza anulowanej pracy.
- [ ] Dokumentacja oraz changelog opisują faktycznie dostarczony zakres i wymaganie aktualizacji hosta.

## Zależności

Plan migracji i fixtures należy przygotować od początku. Końcowy odbiór wymaga [OFF-01](https://github.com/abanach-com/openbot-banachfork/issues/2), [OFF-02](https://github.com/abanach-com/openbot-banachfork/issues/3), [OFF-03](https://github.com/abanach-com/openbot-banachfork/issues/4), [OFF-04](https://github.com/abanach-com/openbot-banachfork/issues/5), [OFF-05](https://github.com/abanach-com/openbot-banachfork/issues/6), [OFF-06](https://github.com/abanach-com/openbot-banachfork/issues/7), [OFF-07](https://github.com/abanach-com/openbot-banachfork/issues/8), [OFF-08](https://github.com/abanach-com/openbot-banachfork/issues/9), [OFF-09](https://github.com/abanach-com/openbot-banachfork/issues/10), [OFF-10](https://github.com/abanach-com/openbot-banachfork/issues/11) i [OFF-11](https://github.com/abanach-com/openbot-banachfork/issues/12).

## Miejsca integracji

- `src/backend/sidebar-layout-store.ts` i `src/backend/offices/` — dotychczasowa organizacja i nowy katalog.
- `src/main/instance-transfer-service.ts`, `src/main/instance-transfer-manifest.ts`, `src/main/instance-transfer-server-preferences.ts` — transfer instalacji.
- `packages/contracts/src/team-protocol/current.ts` — dostępność po stronie hosta.
- `apps/mobile/src/features/workspace/model/workspace-cache.ts` — zasady lokalnej kopii mobilnej.
- `docs/architecture/`, `docs/glossary.md` i `changelog.d/` — opis domeny i wydania.
- `scripts/instance-transfer-everything-e2e.ts` i `scripts/team-protocol-v10-e2e.ts` — istniejące wzorce całościowej weryfikacji.

## Testy i dowody

Używać danych fikcyjnych i izolowanych profili testowych. Scenariusze E2E mają uruchamiać rzeczywiste usługi i zapisywać powtarzalne raporty pod `.openbot-build/`. Dla zmian migracji bazy stosować wymagane fixtures zachowania danych; nie zmieniać wydanych migracji. Sprawdzenia prowadzić wąsko i sekwencyjnie zgodnie z instrukcjami repozytorium, a szerokie bramki pozostawić CI. W raporcie końcowym wymienić powierzchnie sprawdzone, wyniki oraz nieweryfikowane zależności. Nie publikować prywatnych danych ze zrzutu użytkownika jako materiału testowego.
