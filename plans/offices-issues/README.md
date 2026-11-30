# Plan wdrożenia biur i głównego szefa

## Cel

Użytkownik wybiera głównego szefa OpenBot. Stała ikona u góry lewego paska otwiera
jego główny czat. Szef tworzy osobne biura i powołuje liderów. Liderzy organizują
pracę, dobierają specjalistów oraz dostępne modele i konta. Specjaliści realizują
zadania, komunikują się i oddają konkretne rezultaty do niezależnego przeglądu.

Pełne wymagania opisują [plan nadrzędny](EPIC.md) i
[specyfikacja interfejsu](../offices-interface.md). Szczegóły obecnego modułu są w
[dokumencie architektury](../../docs/architecture/offices.md).

Do rozpoczęcia wdrożenia przygotowano [siedem profili agentów GPT](../offices-team.md)
z przydziałem modeli, instrukcjami, własnością plików i pierwszymi zadaniami.

## Stan publikacji

Plan jest opublikowany jako [zgłoszenie nadrzędne #1](https://github.com/abanach-com/openbot-banachfork/issues/1) oraz 12 zgłoszeń wykonawczych. Każde zadanie ma zakres, kryteria odbioru, zależności i punkty integracji w istniejącym kodzie.

Identyfikatory `OFF-01`–`OFF-12` zachowują znaczenie w planie; poniższe odnośniki prowadzą do rzeczywistych issues. Fundament OFF-01 ma przygotowany kod i wynik 22/22 E2E na gałęzi `feat/offices-foundation`. Pozostałe zadania są zaplanowane.

## Kolejność i zależności

| Zadanie | Wynik | Zależności | Etap |
| --- | --- | --- | --- |
| [OFF-01 / #2](https://github.com/abanach-com/openbot-banachfork/issues/2) | Trwała konfiguracja szefa i biur | Brak | Fundament |
| [OFF-02 / #3](https://github.com/abanach-com/openbot-banachfork/issues/3) | Host API, autoryzacja, kontrakty i klienci | OFF-01 | Pierwsza funkcja dostępna dla klienta |
| [OFF-03 / #4](https://github.com/abanach-com/openbot-banachfork/issues/4) | Ikona szefa, ikony biur i zakres nawigacji | OFF-02 | Pierwsza funkcja widoczna w aplikacji |
| [OFF-04 / #5](https://github.com/abanach-com/openbot-banachfork/issues/5) | Zarządzanie biurami przez wybranego szefa | OFF-02, OFF-03, OFF-05, OFF-11 | Zarządzanie organizacją |
| [OFF-05 / #6](https://github.com/abanach-com/openbot-banachfork/issues/6) | Role zarządcze, granty i tworzenie specjalistów | OFF-02, granice OFF-07 i OFF-11 | Zespoły |
| [OFF-06 / #7](https://github.com/abanach-com/openbot-banachfork/issues/7) | Dobór kont, modeli i rozumowania | OFF-05, limity OFF-11 | Zasoby zespołu |
| [OFF-07 / #8](https://github.com/abanach-com/openbot-banachfork/issues/8) | Faktyczne granice środowisk wykonawczych | OFF-02; wspólny kontrakt grantów z OFF-05 | Warunek autonomicznego wykonania |
| [OFF-08 / #9](https://github.com/abanach-com/openbot-banachfork/issues/9) | Komunikacja i pamięć projektu | OFF-02, OFF-05, OFF-07 | Współpraca |
| [OFF-09 / #10](https://github.com/abanach-com/openbot-banachfork/issues/10) | Dynamiczne workflow i trwałe zadania | OFF-05–OFF-08, OFF-11 | Realizacja celów |
| [OFF-10 / #11](https://github.com/abanach-com/openbot-banachfork/issues/11) | Niezależny review i odbiór rezultatów | OFF-08, OFF-09 | Kontrola jakości |
| [OFF-11 / #12](https://github.com/abanach-com/openbot-banachfork/issues/12) | Limity, zatrzymanie drzewa, audyt i nadzór | Fundament OFF-02; rozwój wraz z OFF-05–OFF-10 | P0 przed autonomią, panel P1 |
| [OFF-12 / #13](https://github.com/abanach-com/openbot-banachfork/issues/13) | Przenoszenie istniejących zespołów i odbiór wydania | Wszystkie powyższe | Gotowość do użycia |

Numery służą do porządkowania zakresu. Nie oznaczają, że zabezpieczenia z OFF-07 i OFF-11
czekają do końca. Minimalne granty, kontrola pochodzenia, limity i zatrzymywanie powstają
przed udostępnieniem autonomicznego wykonania. Dokumenty kontraktów można rozwijać równolegle;
zależności wykonawcze wymagają połączonych testów przed włączeniem funkcji.

## Pierwszy zakres kodu

Gałąź `feat/offices-foundation` zaczyna OFF-01: lokalną domenę trwałej konfiguracji,
walidację, kontrolę rewizji, archiwizację oraz test rzeczywistego zapisu i ponownego
odczytu. Moduł jest niewystawiony w aplikacji. Interfejs, zarządzanie agentami, wybór
modeli przez liderów, sandboxy i autonomia pozostają zadaniami następnych etapów.

Nie przypisujemy zakończonym fragmentom statusu ukończenia całego produktu. Raport
każdego etapu ma podawać dostępne zachowanie, wynik weryfikacji oraz pozostały zakres.

## Scenariusz odbioru całości

1. Użytkownik wskazuje szefa i jego konfigurację; ikona zawsze otwiera jego główny wątek.
2. Szef tworzy dwa biura, a ich ikony pojawiają się bez restartu.
3. Lider biura tworzy potrzebnych specjalistów z pełnymi opisami i dobiera dozwolone zasoby.
4. Specjaliści pracują w przyznanym zakresie, wymieniają informacje i przekazują wersjonowane rezultaty.
5. Inny specjalista wykonuje review; poprawiona wersja wymaga ponownego odbioru.
6. Restart oraz zmiana obsługiwanego klienta zachowują stan i nie duplikują pracy.
7. Zatrzymanie jednego biura blokuje jego potomków i nowe uruchomienia, pozostawiając drugie aktywne.
8. Obecne rozmowy, profile, ustawienia i dane użytkownika pozostają zachowane.
