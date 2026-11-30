# [OFF-01][P0] Trwały katalog biur i wybór głównego szefa na hoście

## Cel

Zapisać podstawową strukturę organizacyjną hosta: wybranego przez użytkownika głównego szefa, biura, ich nazwy, opisy, ikony, liderów i członków. Biuro oznacza przestrzeń zespołu, a stanowisko określa rolę agenta w tej przestrzeni. Żaden model ani nazwa agenta nie mogą być warunkiem działania tej funkcji.

## Stan obecny i planowany

Na gałęzi roboczej jest moduł `src/backend/offices/` z plikiem `openbot-office-directory.json`, wewnętrznym polem `version: 1`, numerem rewizji, walidacją oraz operacjami domenowymi. Dnia 30.11.2026 jego test E2E zakończył 22 scenariusze poprawnie. Jest to fundament backendu bez produkcyjnej integracji. Sam zapis identyfikatora szefa lub lidera nie nadaje uprawnień i nie ogranicza narzędzi. Moduł nie jest jeszcze transportem IPC, capability Team API, interfejsem użytkownika ani mechanizmem sandboxa. Wynik testu tego modułu nie oznacza ukończenia całej funkcji biur.

## Zakres

- Zachować `chiefAgentId` osobno od rekordów biur. Wybór dotyczy hosta, który przechowuje katalog.
- Przechowywać stabilny identyfikator biura, nazwę, opis, symbol i kolor ikony, członków, lidera oraz stan archiwizacji.
- Weryfikować istnienie agentów, unikalność członków i przynależność lidera do biura.
- Dopuścić członkostwo jednego agenta w kilku biurach. Nie wywodzić z tego wspólnego środowiska wykonawczego ani wspólnego kontekstu zadań.
- Udostępnić operacje wyboru szefa, utworzenia i aktualizacji biura, zmiany członków, archiwizacji, przywrócenia oraz porządkowania odwołań po usunięciu agenta.
- Szeregować mutacje, wymagać oczekiwanej rewizji i publikować nowy stan pamięci dopiero po zapisie.
- Zachować istniejący plik przy nieobsługiwanej wersji, uszkodzeniu lub błędzie odczytu. Nie zastępować go pustą konfiguracją.

## Kryteria akceptacji

- [ ] Świeży katalog ma pustą listę biur i niewybranego szefa; nie wybiera samodzielnie agenta.
- [ ] Wybór szefa i biura można odczytać po ponownym utworzeniu instancji store.
- [ ] Zmiana nazwy lub ikony zachowuje identyfikator i członkostwo biura.
- [ ] Nieznany agent, powtórzony członek i lider spoza zespołu są odrzucani.
- [ ] Konflikt rewizji nie nadpisuje nowszej konfiguracji.
- [ ] Ponowienie utworzenia tego samego biura po odświeżeniu rewizji nie tworzy duplikatu; sprzeczna definicja zostaje odrzucona.
- [ ] Archiwizacja zachowuje agentów, ich rozmowy i pliki.
- [ ] Błąd zapisu nie zmienia ostatniego poprawnego snapshotu.
- [ ] Porządkowanie usuniętych agentów nie usuwa całych biur ani ich pozostałych członków.

## Zależności

Pierwszy etap nie wymaga transportu ani interfejsu. Udostępnienie katalogu aplikacji realizuje [OFF-02](OFF-02.md), a jego widoczność [OFF-03](OFF-03.md). Przenoszenie danych użytkownika i końcowy rollout należą do [OFF-12](OFF-12.md).

## Miejsca integracji

- `src/backend/offices/office-directory-schema.ts` — schemat pliku, akcji, snapshotu i błędów.
- `src/backend/offices/office-directory-actions.ts` — reguły mutacji i spójności odwołań.
- `src/backend/offices/office-directory-file.ts` — odczyt wersji i zapis przez plik tymczasowy.
- `src/backend/offices/office-directory-store.ts` — serializacja operacji i rewizje.
- `src/backend/sidebar-layout-store.ts` — istniejący wzorzec organizacji widoku; sekcje pozostają odrębnym pojęciem.

## Testy i dowody

Istniejący `scripts/office-directory-e2e.ts` uruchamia rzeczywisty store na katalogu tymczasowym. Wynik z 30.11.2026: 22/22 scenariusze poprawne. Raport JSON pod `.openbot-build/` jest dowodem dla odczytu po restarcie, konfliktu rewizji, odmowy błędnych członków, ochrony nowszego pliku i pozostałych przypadków zapisanych w harnessie. Po dalszych zmianach należy uruchamiać ten wąski test ponownie. Nie potrzeba globalnego buildu do oceny tego niewystawionego modułu. Przejście testu nie potwierdza działania transportu, ról ani izolacji.
