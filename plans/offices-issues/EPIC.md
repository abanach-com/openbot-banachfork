# [PLAN] Główny szef, biura i autonomiczne zespoły agentów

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

GitHub odrzucił utworzenie zgłoszenia, ponieważ funkcja Issues jest wyłączona w tym forku.
Poniższe odnośniki prowadzą do gotowych treści. Po włączeniu Issues zostaną zastąpione
rzeczywistymi numerami zgłoszeń; identyfikatory OFF nie oznaczają już opublikowanych issues.

- [ ] [OFF-01 — Trwała konfiguracja szefa i biur](OFF-01.md).
- [ ] [OFF-02 — Host API, autoryzacja i obsługa klientów](OFF-02.md).
- [ ] [OFF-03 — Ikona szefa, ikony biur i nawigacja](OFF-03.md).
- [ ] [OFF-04 — Narzędzia zarządzania dla głównego szefa](OFF-04.md).
- [ ] [OFF-05 — Liderzy, granty i tworzenie specjalistów](OFF-05.md).
- [ ] [OFF-06 — Dobór kont, modeli i poziomów rozumowania](OFF-06.md).
- [ ] [OFF-07 — Środowiska wykonawcze i granice dostępu](OFF-07.md).
- [ ] [OFF-08 — Komunikacja, wątki i pamięć projektowa](OFF-08.md).
- [ ] [OFF-09 — Dynamiczne workflow i trwałe zadania](OFF-09.md).
- [ ] [OFF-10 — Niezależny review i wersjonowane rezultaty](OFF-10.md).
- [ ] [OFF-11 — Nadzór, limity, audyt i zatrzymanie](OFF-11.md).
- [ ] [OFF-12 — Istniejące zespoły, migracja i odbiór wydania](OFF-12.md).

Szczegółowa [kolejność wdrożenia](README.md), [specyfikacja interfejsu](../offices-interface.md)
i [architektura pierwszego etapu](../../docs/architecture/offices.md) uzupełniają te zadania.

## Kryterium ukończenia całego planu

Użytkownik wybiera dowolnego wspieranego głównego szefa. Szef zakłada dwa biura. Lider tworzy potrzebnego specjalistę, wybiera dostępną konfigurację i deleguje pracę. Specjaliści konsultują się i wykonują zadania w swoim zakresie. Inny agent ocenia konkretny rezultat; poprawki przechodzą ponowny odbiór. Postęp pozostaje spójny po restarcie i na obsługiwanych klientach zdalnych. Stop jednego biura zatrzymuje jego pracę bez zatrzymania drugiego. Wszystkie punkty mają weryfikowalne wyniki testów i jawny status.
