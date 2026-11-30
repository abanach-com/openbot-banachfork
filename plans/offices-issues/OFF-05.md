# [OFF-05][P0] Liderzy wyłącznie zarządzają i tworzą kompletnych specjalistów

**Zgłoszenie GitHub:** [#6](https://github.com/abanach-com/openbot-banachfork/issues/6)

**Plan nadrzędny:** https://github.com/abanach-com/openbot-banachfork/issues/1

**Status:** zaplanowane do implementacji.

## Cel

Lider biura ma organizować i nadzorować zespół: rozpisywać zadania, dobierać specjalistów, delegować pracę, organizować przeglądy, rozwiązywać blokady organizacyjne i odbierać rezultaty. Kodowanie, projektowanie, testy, szczegółowa analiza techniczna i integracja pozostają zadaniami wykonawców. Dotyczy to również agenta nazwanego „głównym programistą”, jeżeli pełni funkcję lidera technicznego.

## Stan obecny i planowany

OpenBot ma tworzenie agentów i edycję profili, ale sama nazwa stanowiska nie tworzy ograniczenia wykonawczego. Planowane są jawne role i granty zarządcze sprawdzane na hoście, pełna karta stanowiska oraz cykl tworzenia i przypisania specjalisty. `leaderAgentId` w katalogu biur jest odwołaniem organizacyjnym; dopiero ten etap nadaje mu znaczenie dla narzędzi i delegowania.

## Zakres

- Ograniczyć lidera do narzędzi organizacyjnych i odczytu materiałów potrzebnych do nadzoru. Zachować możliwość tworzenia instrukcji i konfiguracji podległych agentów.
- Oddzielić prawo do wykonania operacji od prawa do przydzielenia dopuszczonego zakresu specjaliście. Lider może przydzielić programiście zapis w projekcie, nie otrzymując samemu terminala i dostępu do implementacji.
- Karta stanowiska zawiera cel, obowiązki, szczegółowe instrukcje, materiały, oczekiwany wynik, kryteria odbioru, przełożonego, zasady komunikacji, narzędzia i zakres środowiska.
- Przed utworzeniem wyszukać odpowiedniego członka zespołu; ponowne wykorzystanie między biurami wymaga jawnego przypisania i odrębnego kontekstu wykonania.
- Obsłużyć agentów stałych i tymczasowych, pierwsze zadanie, archiwizację i historię autora utworzenia.
- Dalsze poziomy kierownicze dopuścić tylko przez grant i limity obejmujące wszystkich potomków.

## Kryteria akceptacji

- [ ] Lider tworzy specjalistę z kompletnym opisem, członkostwem, konfiguracją i pierwszym zadaniem.
- [ ] Nie przejmuje implementacji po błędzie wykonawcy; deleguje poprawkę, pomoc albo zmianę wykonawcy.
- [ ] Szczegółowy review i rozwiązywanie konfliktów kodu są zadaniami właściwych specjalistów.
- [ ] Bezpośrednie wywołanie narzędzia roboczego przez lidera jest odrzucane także poza UI.
- [ ] Uprawnienia przekazywane potomkom mieszczą się w dozwolonych szablonach i zakresie biura.
- [ ] Ponowienie tworzenia nie zakłada drugiego agenta ani drugiego zadania.
- [ ] Lider nie zmienia członków obcego biura bez osobnego uprawnienia.
- [ ] Zmiana roli odświeża rzeczywiste możliwości kolejnych tur.
- [ ] Archiwizacja specjalisty zachowuje jego rezultaty potrzebne projektowi.

## Zależności

Wymaga [OFF-01](https://github.com/abanach-com/openbot-banachfork/issues/2) i [OFF-02](https://github.com/abanach-com/openbot-banachfork/issues/3). Generyczny mechanizm ról, grantów oraz tworzenia specjalistów powstaje niezależnie od narzędzi głównego szefa; [OFF-04](https://github.com/abanach-com/openbot-banachfork/issues/5) później korzysta z niego dla zakresu hosta. Dobór konfiguracji rozwija [OFF-06](https://github.com/abanach-com/openbot-banachfork/issues/7). Uruchamianie autonomicznych specjalistów wymaga gotowych granic z [OFF-07](https://github.com/abanach-com/openbot-banachfork/issues/8) i podstawowych limitów z [OFF-11](https://github.com/abanach-com/openbot-banachfork/issues/12); ich brak nie jest rozwiązywany samym promptem.

## Miejsca integracji

- `src/backend/agent/profile-tools.ts` i `src/backend/agent/profile-generation.ts` — tworzenie i opis profilu.
- `src/main/agent-instructions-files.ts` — istniejące instrukcje stałe agenta.
- `src/backend/agent/openbot-tool-router.ts`, `src/backend/agent/tool-catalog.ts`, `src/backend/agent/developer-instructions.ts` — kontrola narzędzi i roli.
- `src/backend/agent-service.ts` — konfiguracja, archiwizacja i uruchomienia.
- `src/backend/offices/office-directory-actions.ts` — członkostwo i lider.

## Testy i dowody

E2E powinno prowadzić lidera przez brak kompetencji w zespole, utworzenie specjalisty, ponowienie tej samej operacji i delegowanie zadania. Sprawdzić odmowę narzędzia wykonawczego, próbę nadania niedozwolonego prawa oraz przydział do niewłaściwego biura. Potwierdzić, że agent będący członkiem dwóch biur nie współdzieli przez ten fakt aktywnych sandboxów ani materiałów zlecenia.
