# [PLAN] Główny szef, biura i autonomiczne zespoły agentów

**Zgłoszenie GitHub:** [#1](https://github.com/abanach-com/openbot-banachfork/issues/1)

## Cel i decyzja użytkownika

Rozbudować OpenBot o osobne **biura/siedziby**, zarządzane przez agentów, z własnymi zespołami, projektami, wątkami i przepływami pracy. Użytkownik podaje cel, a uprawnieni kierownicy organizują wykonanie przez specjalistów.

**Użytkownik sam wybiera głównego szefa oraz jego konto, dostawcę, model i poziom rozumowania. Nie wpisujemy Astry ani żadnego innego modelu na stałe.** Nazwa, awatar i konfiguracja pochodzą z wybranego profilu. Wybór ten nie może być nadpisywany przez routing modeli zespołu.

**Liderzy wykonują wyłącznie pracę zarządczą.** Planują, tworzą i dobierają specjalistów, przydzielają zadania, nadzorują postęp, organizują przeglądy i odbierają rezultaty. Implementację, testy, szczegółowy review i integrację wykonują wyspecjalizowani agenci.

## Układ aplikacji

Referencją jest układ aplikacji dostarczony przez użytkownika: wąski pionowy pasek po lewej, obok szeroka lista agentów i centralny czat.

1. Logo aplikacji pozostaje na górze.
2. **Pierwsza funkcjonalna ikona pod logo: „Główny szef”.** Otwiera zawsze główny czat wybranego agenta, bez przejmowania ostatniego podwątku lub rozmowy z innego biura.
3. Poniżej jest wydzielona, przewijana grupa ikon biur. Biuro ma nazwę, ikonę, kolor i wskaźnik stanu/uwagi.
4. Kliknięcie biura przełącza szeroki panel boczny na jego agentów, projekty, kanały i wątki. Obszar główny zachowuje istniejący czat i widoki pracy.
5. Główny szef może tworzyć biura przez narzędzia aplikacji. Nowe biuro pojawia się jako ikona bez restartu.
6. Istniejące widoki wszystkich agentów, workflow, zadań, plików i ustawień pozostają dostępne.
7. Wybrany zakres jest przypisany do aktywnego hosta. Biuro nie jest dodatkowym serwerem.
8. Obsłużyć brak szefa, brak biur, puste biuro, niedostępnego agenta, rozłączony host, odmowę zapisu i starszy host bez capability.

Zrzut służy wyłącznie do określenia układu. Nie kopiujemy do publicznego repozytorium nazw, treści ani załączników z widocznych na nim rozmów.

## Słownik domeny

| Pojęcie | Znaczenie |
| --- | --- |
| Główny szef | Wybrany przez użytkownika agent zarządzający organizacją aktywnego hosta |
| Biuro / siedziba | Przestrzeń z własną ikoną, zespołem, projektami, zasobami i granicami dostępu |
| Stanowisko | Rola w biurze: lider, programista, UI/UX, QA, architekt, recenzent |
| Lider | Agent odpowiedzialny za plan i nadzór, z narzędziami zarządczymi |
| Specjalista | Wykonawca określonego rodzaju pracy lub szczegółowego przeglądu |
| Projekt | Cel i zakres pracy w biurze; początkowo może być jeden domyślny projekt |
| Zadanie | Praca z właścicielem, wejściem, zależnościami, kryteriami odbioru i stanem |
| Rezultat | Wersjonowany artefakt, który można ocenić i przyjąć |

Folder/sekcja sidebaru pozostaje sposobem porządkowania widoku. Nie nadaje uprawnień. Istniejące role ludzkich członków serwera nie są rolami organizacyjnymi agentów.

## Co ma umieć główny szef

- Odczytać strukturę i status biur.
- Tworzyć, nazywać, organizować, zatrzymywać i archiwizować biura w przyznanym zakresie.
- Porządkować agentów, foldery, kanały i wątki oraz zarządzać workflow i rutynami przez istniejące usługi aplikacji.
- Powoływać liderów oraz przekazywać cel, materiały, kryteria odbioru i limity.
- Nadzorować projekty przez raporty i zgłoszone blokady.
- Używać tych samych operacji domenowych co ręczny interfejs.
- Zachowywać prawdziwą tożsamość i pochodzenie operacji.

## Co ma umieć lider

- Budować i zmieniać plan pracy.
- Wyszukiwać istniejącego specjalistę przed utworzeniem nowego.
- Tworzyć potrzebnych agentów stałych lub tymczasowych z pełną kartą stanowiska.
- Wybrać dostępne konto, dostawcę, model i obsługiwany poziom rozumowania wykonawcy.
- Delegować zadania i konsultacje, obserwować zależności oraz blokady.
- Zlecać niezależne przeglądy i poprawki.
- Odbierać wyniki według jawnych kryteriów i raportować postęp.

Karta stanowiska obejmuje cel, obowiązki, instrukcje, materiały wejściowe, oczekiwane rezultaty, kryteria odbioru, przełożonego, zasady komunikacji, dozwolone narzędzia i zakres środowiska. Prawo nadania specjaliście dopuszczonego dostępu jest odrębne od prawa lidera do samodzielnego wykonywania pracy.

## Dobór zasobów

Lider wybiera kombinację **dostawca → dozwolone konto → dostępny model → obsługiwany poziom rozumowania**. Katalog pochodzi z rzeczywistej integracji i konkretnego konta. „Luna”, „Terra”, „niski” i „ultra” są przykładami użytkownika, nie sztywną listą.

Uwzględnić wymagane możliwości, trudność, ocenę wcześniejszych wyników, termin, stan połączenia, znane limity i budżet. Brak odczytu limitu oznacza „nieznany”. Zmiany konfiguracji nie mogą przełączać globalnego logowania innych agentów. Przy zadaniu zapisać wykorzystaną konfigurację i zwięzły powód decyzji.

## Izolacja i współpraca

- Każdy specjalista ma środowisko i uprawnienia odpowiadające zadaniu.
- Odczyt, zapis, uruchamianie i zatwierdzanie to osobne prawa.
- Review dotyczy konkretnej wersji rezultatu.
- Kanały, wątki i wiadomości są powiązane z biurem/projektem/zadaniem.
- Udostępnianie materiałów między biurami jest jawne.
- Izolacja musi obejmować terminal, procesy, pliki, MCP, przeglądarkę i poświadczenia. Worktree i filtr sidebaru same tego nie zapewniają.
- Polecenie agenta nie staje się poleceniem użytkownika.
- Nowa autonomia działa przez jawne granty sprawdzane na hoście, bez globalnego zdejmowania istniejących kontroli.

## Trwałość i kontrola

Operacje tworzące zasoby muszą znosić ponowienie bez duplikowania. Zapis pracy, wersji planu i rezultatów pozwala wznowić zadania po restarcie. Limity obejmują całe drzewo potomków i wspólne zasoby kont. Stop biura blokuje dalsze uruchomienia i zatrzymuje aktywną pracę potomną; spóźniony wynik nie wznawia anulowanego zadania.

## Potwierdzone podstawy w obecnym kodzie

Audyt dotyczy bazowego commita `83e9673` na forku:

- `packages/ui/src/features/window/PageRail.tsx` — istniejący pionowy pasek.
- `src/backend/sidebar-layout-store.ts` — trwałość sekcji, nie domena biur.
- `src/backend/agent/model-tools.ts` i `profile-tools.ts` — modele, effort, konta i aktualizacje profili.
- `src/backend/agent/openbot-tool-router.ts` — narzędzia agentów i ograniczenia źródła wywołania.
- `src/backend/channel-management.ts` — kontrole pochodzenia zmian kanałów.
- `packages/contracts/src/team-protocol/current.ts` — opcjonalne capabilities; zachować wydane protokoły.

To rozszerzenie istniejących usług OpenBot. Nie zakładamy, że opisane role, granice biur i autonomia już działają.

## Kolejność dostarczania

| Etap | Rezultat |
| --- | --- |
| 0 | Spójny plan i przetestowana domena trwałej konfiguracji |
| 1 | Host API, wybór szefa, stała ikona i działająca nawigacja biur |
| 2 | Jawne granty, kierownicze role, tworzenie specjalistów i dobór zasobów |
| 3 | Izolowane wykonanie, komunikacja i trwałe workflow |
| 4 | Review, integracja rezultatów, nadzór i pełne scenariusze odbioru |

**Pierwsza gałąź robocza: `feat/offices-foundation`.** Jej pierwszy zakres to niewystawiony jeszcze moduł domeny z rzeczywistym testem zapisu/odczytu. Nie oznacza wdrożenia interfejsu, sandboxów ani autonomicznego zarządzania.

Moduł fundamentu przeszedł 22 scenariusze E2E, w tym odczyt w nowym procesie,
zmianę i odłączenie szefa, konflikt rewizji oraz zachowanie danych przy błędach zapisu.
Wynik dotyczy zakresu OFF-01; pozostałe etapy są planem implementacji.

## Issues wykonawcze

Plan jest podzielony na 12 powiązanych zgłoszeń. Fundament danych ma przygotowaną implementację; pozostałe etapy czekają na realizację.

- [ ] [OFF-01 — Trwała konfiguracja szefa i biur](https://github.com/abanach-com/openbot-banachfork/issues/2).
- [ ] [OFF-02 — Host API, autoryzacja i obsługa klientów](https://github.com/abanach-com/openbot-banachfork/issues/3).
- [ ] [OFF-03 — Ikona szefa, ikony biur i nawigacja](https://github.com/abanach-com/openbot-banachfork/issues/4).
- [ ] [OFF-04 — Narzędzia zarządzania dla głównego szefa](https://github.com/abanach-com/openbot-banachfork/issues/5).
- [ ] [OFF-05 — Liderzy, granty i tworzenie specjalistów](https://github.com/abanach-com/openbot-banachfork/issues/6).
- [ ] [OFF-06 — Dobór kont, modeli i poziomów rozumowania](https://github.com/abanach-com/openbot-banachfork/issues/7).
- [ ] [OFF-07 — Środowiska wykonawcze i granice dostępu](https://github.com/abanach-com/openbot-banachfork/issues/8).
- [ ] [OFF-08 — Komunikacja, wątki i pamięć projektowa](https://github.com/abanach-com/openbot-banachfork/issues/9).
- [ ] [OFF-09 — Dynamiczne workflow i trwałe zadania](https://github.com/abanach-com/openbot-banachfork/issues/10).
- [ ] [OFF-10 — Niezależny review i wersjonowane rezultaty](https://github.com/abanach-com/openbot-banachfork/issues/11).
- [ ] [OFF-11 — Nadzór, limity, audyt i zatrzymanie](https://github.com/abanach-com/openbot-banachfork/issues/12).
- [ ] [OFF-12 — Istniejące zespoły, migracja i odbiór wydania](https://github.com/abanach-com/openbot-banachfork/issues/13).

Szczegółowa [kolejność wdrożenia](https://github.com/abanach-com/openbot-banachfork/blob/feat/offices-foundation/plans/offices-issues/README.md), [specyfikacja interfejsu](https://github.com/abanach-com/openbot-banachfork/blob/feat/offices-foundation/plans/offices-interface.md)
i [architektura pierwszego etapu](https://github.com/abanach-com/openbot-banachfork/blob/feat/offices-foundation/docs/architecture/offices.md) uzupełniają te zadania.

## Kryterium ukończenia całego planu

Użytkownik wybiera dowolnego wspieranego głównego szefa. Szef zakłada dwa biura. Lider tworzy potrzebnego specjalistę, wybiera dostępną konfigurację i deleguje pracę. Specjaliści konsultują się i wykonują zadania w swoim zakresie. Inny agent ocenia konkretny rezultat; poprawki przechodzą ponowny odbiór. Postęp pozostaje spójny po restarcie i na obsługiwanych klientach zdalnych. Stop jednego biura zatrzymuje jego pracę bez zatrzymania drugiego. Wszystkie punkty mają weryfikowalne wyniki testów i jawny status.

## Stan pierwszej implementacji

Kod fundamentu jest opublikowany w [commicie 9414979](https://github.com/abanach-com/openbot-banachfork/commit/941497953b3e9326aa0d1415874cdbcc7d5db5b5) na gałęzi `feat/offices-foundation`. Test E2E: 22/22 scenariuszy; lint, kontrola podstaw UI i `typecheck:node` zakończone powodzeniem. Moduł nie jest jeszcze połączony z produkcyjnym UI, IPC, Team API ani autonomicznym wykonaniem. Wszystkie dalsze punkty opisują planowany produkt.


## Zespół przygotowany do rozpoczęcia pracy

Gotowe są [siedem profili GPT i instrukcja uruchomienia](https://github.com/abanach-com/openbot-banachfork/blob/feat/offices-foundation/plans/offices-team.md) oraz [źródła paczki importu](https://github.com/abanach-com/openbot-banachfork/tree/feat/offices-foundation/plans/offices-team-import): lider projektu, Backend, UI/UX, Klienci/mobile, Security, QA/integracja i Dokumentacja. Każdy ma pełne instrukcje, rekomendowaną rodzinę modelu/wysiłek, własność zmian i pierwsze zadanie. Użytkownik wybiera dostępne konto i konkretny model przed rozpoczęciem pracy.

Zespół jest przeznaczony do dodania teraz w obecnej instancji OpenBot użytkownika. Ma pracować nad tym forkiem i doprowadzić cały plan #2–#13 do sprawdzonej integracji oraz końcowego scenariusza odbioru. Po pierwszej fali lider zleca następne zależne etapy, poprawki i weryfikację w ramach tego samego projektu.

Pierwsza fala: odbiór fundamentu [#2](https://github.com/abanach-com/openbot-banachfork/issues/2), kontrakty i host [#3](https://github.com/abanach-com/openbot-banachfork/issues/3) oraz specyfikacja interfejsu [#4](https://github.com/abanach-com/openbot-banachfork/issues/4). Lider projektu tylko zarządza; głównego szefa aplikacji nadal wybiera użytkownik. Paczka profili nie wdraża jeszcze domeny biur, grantów ani sandboxów i nie uruchamia samodzielnie zadań.
