# Biura i główny szef — specyfikacja interfejsu

## Status i zakres

Ten dokument opisuje **docelowe zachowanie produktu** na podstawie wymagań właściciela forka. Szczegółowe decyzje interakcyjne stanowią plan wdrożenia. Obecny etap prac obejmuje fundament domeny po stronie backendu oraz plan wdrożenia. Interfejs produkcyjny nie został jeszcze zmieniony. Opisane poniżej ekrany, uprawnienia i działania automatyczne wymagają osobnych etapów implementacji i weryfikacji.

Dokument jest po polsku, zgodnie z językiem wymagań użytkownika. Identyfikatory kodu pozostają po angielsku. Zrzut ekranu użytkownika służy wyłącznie jako odniesienie do układu aplikacji; jego rozmowy, nazwy prywatnych zespołów i pliki nie są częścią specyfikacji.

### Cel

Użytkownik wybiera głównego szefa OpenBot i rozmawia z nim przez stałą ikonę przy górze lewego paska. Szef organizuje aplikację, zakłada biura i powołuje liderów. Każde biuro ma własną ikonę, zespół, projekty, zadania i miejsce rozmów. Liderzy zajmują się zarządzaniem i nadzorem. Specjaliści realizują zadania we własnych środowiskach i oddają wyniki do przeglądu.

Główny szef jest wskazanym przez użytkownika agentem. Jego nazwa, dostawca, konto, model i poziom rozumowania są konfigurowalne. Aplikacja nie wybiera go według nazwy ani nie zakłada konkretnego modelu.

## 1. Pojęcia i granice

Zakres wdrożenia i zależności opisuje [plan zadań](offices-issues/README.md).

| Pojęcie | Znaczenie w interfejsie | Właściciel stanu |
| --- | --- | --- |
| Host / serwer | Komputer, na którym działa OpenBot i który przechowuje dane | Istniejące usługi serwera |
| Główny szef | Agent wybrany do zarządzania organizacją danego hosta | Konfiguracja organizacji na hoście |
| Biuro / siedziba | Nazwana przestrzeń zespołu z celem, członkami, liderem i zasobami | Domena biur na hoście |
| Stanowisko | Obowiązki agenta, np. lider, programista, UI/UX, tester lub recenzent | Przypisanie organizacyjne i karta stanowiska |
| Agent | Konkretny wykonawca z własną tożsamością, instrukcjami, historią i środowiskiem | Istniejąca domena agentów |
| Folder / sekcja | Sposób porządkowania rozmów w panelu bocznym | Istniejący `SidebarLayoutStore` |
| Kanał | Wspólna rozmowa uczestników zespołu | Istniejąca domena kanałów |
| Wątek | Rozmowa agenta lub kontekst wykonania konkretnego zadania | Istniejąca domena wątków |
| Workflow | Zapisany przepływ pracy i jego wykonania | Istniejąca domena workflow |

Biuro należy do hosta, ale nie tworzy nowego serwera ani nowej instalacji OpenBot. Stanowisko organizacyjne agenta jest odrębne od roli człowieka na serwerze (`owner`, `admin`, `member`) i od istniejącej roli dostępu członków do agentów. Uprawnienia człowieka nadal określają, które zasoby może zobaczyć i zmienić.

Folder może porządkować agentów wewnątrz biura. Przeniesienie rozmowy do folderu nie zmienia członkostwa w biurze ani uprawnień. Zmiana modelu nie zmienia stanowiska, tożsamości agenta ani przynależności do biura.

Filtrowanie listy po biurze jest zachowaniem nawigacji. Dostęp do danych, narzędzi, kont i środowisk musi być egzekwowany po stronie hosta. Interfejs pokazuje stan izolacji potwierdzony przez runtime; sama ikona biura nie uprawnia do wyświetlenia oznaczenia „odizolowane”.

## 2. Lewy pasek na desktopie i w przeglądarce

Istniejący `PageRail` jest miejscem wejścia do organizacji. Układ od góry:

1. Dotychczasowe logo aplikacji.
2. Stała ikona „Główny szef”, jako pierwsza funkcjonalna pozycja.
3. Lista ikon aktywnych biur w zapisanej kolejności.
4. Działanie „Nowe biuro” dla uprawnionego użytkownika i wejście do archiwum.
5. Dotychczasowe wejście do wszystkich agentów oraz strony workflow, zadań, biblioteki i pozostałych funkcji.
6. Dotychczasowe informacje o wykorzystaniu kont, ustawienia i wybór serwera przy dolnej krawędzi.

Lista biur ma własne przewijanie. Jej rozrost nie wypycha ustawień poza okno i nie zmniejsza przycisków do nieczytelnego rozmiaru. Stała ikona szefa pozostaje dostępna. Górna grupa organizacji i grupa stron aplikacji są wizualnie rozdzielone.

Każda ikona biura ma nazwę dostępną dla czytnika ekranu i w podpowiedzi, wyraźny stan zaznaczenia oraz menu działań. Rozróżnienie biur nie opiera się wyłącznie na kolorze. Powtarzające się nazwy dostają dodatkowy opis celu lub lidera w selektorach; komunikaty operacji korzystają ze stabilnego identyfikatora zasobu.

Nieprzeczytane wiadomości, pytania do użytkownika i praca w toku mają spójne wskaźniki. Liczniki obejmują wyłącznie dane, do których aktualny użytkownik ma dostęp. Szczegóły stanu pojawiają się po otwarciu biura; pasek nie zmienia się w listę wszystkich zdarzeń zespołu.

## 3. Wybór głównego szefa

### Pierwsze użycie

Na hoście obsługującym funkcję ikona jest widoczna również bez przypisanego szefa. Uprawniony użytkownik po jej wybraniu otrzymuje widok konfiguracji z listą dostępnych agentów oraz działaniem otwarcia istniejącego formularza tworzenia agenta. Nowo utworzony agent zostaje szefem dopiero po jawnym wyborze przez użytkownika.

Wybór prezentuje nazwę, stanowisko i awatar agenta oraz jego aktualną konfigurację wykonania. Dane konta ograniczają się do bezpiecznej etykiety i stanu. W formularzu nie ma domyślnego wskazania Astry, Luny, Terry ani innego konkretnego modelu. Nazwy i poziomy rozumowania pochodzą z aktualnego katalogu dostępnego konta.

Zapis kończy się dopiero po potwierdzeniu przez hosta. Podczas zapisu powtórne zatwierdzenie jest zablokowane. Błąd pozostawia wybór w formularzu i pozwala ponowić operację. Użytkownik może anulować formularz bez zmiany konfiguracji.

### Otwarcie rozmowy

Po skonfigurowaniu ikona otwiera **główny wątek wybranego szefa**. Zachowuje jego istniejącą historię i korzysta z normalnego widoku rozmowy. Nie otwiera ostatnio użytego podwątku, kanału ani oczekującego zadania tego agenta.

Tryb „Główny szef” pokazuje jego rozmowę jako główną przestrzeń pracy. Boczne informacje mogą pokazywać stan biur, ale wiadomość wpisana w tym trybie zawsze trafia do wskazanego szefa. Przejście do rozmowy ze specjalistą jest jawnym wyborem agenta w odpowiednim biurze lub w widoku wszystkich agentów.

Zajęty szef nadal daje się otworzyć. Kolejkowanie i ewentualne sterowanie jego pracą wykorzystują istniejące zachowanie rozmowy. Kliknięcie ikony nie wysyła automatycznie wiadomości, nie resetuje kontekstu i nie rozpoczyna zadania modelowego.

### Zmiana i usunięcie przypisania

Menu szefa ma działania otwarcia ustawień agenta oraz zmiany przypisania, odpowiednio do uprawnień człowieka. Zmiana szefa nie usuwa poprzedniego agenta, jego plików ani historii. Nowe przypisanie obowiązuje po potwierdzonym zapisie i jest rozsyłane do pozostałych klientów.

Sam agent nie może przejąć roli głównego szefa ani zmienić osoby wskazanej przez użytkownika. Wyłączenie przypisania przywraca stan konfiguracji. Jeżeli agent zostanie usunięty lub człowiek straci do niego dostęp, interfejs wyświetla odpowiedni stan zamiast automatycznie wybierać zastępcę.

Równoczesne zmiany z dwóch klientów wymagają kontroli rewizji. Klient z nieaktualną konfiguracją pokazuje aktualny wybór hosta i pozwala ponownie świadomie zapisać zmianę.

## 4. Tworzenie i organizowanie biur

Biuro można utworzyć ręcznie lub przez narzędzie uprawnionego szefa. Obie ścieżki zapisują ten sam obiekt domeny i wywołują tę samą aktualizację interfejsu. Biuro utworzone przez agenta pojawia się na pasku również u pozostałych uprawnionych klientów.

Formularz nowego biura zawiera nazwę, cel, ikonę lub kolor oraz opcjonalne wskazanie istniejącego lidera. Biuro bez lidera jest poprawnym stanem przygotowania; ma czytelną informację „Brak lidera”. Przypisanie modelu całemu biuru nie jest wymagane, ponieważ wykonawcy mogą używać różnych konfiguracji.

Po ręcznym utworzeniu użytkownik przechodzi do nowego biura. Biuro utworzone w tle przez agenta pojawia się na pasku bez zabierania użytkownikowi aktualnego czatu; podsumowanie operacji pozwala je otworzyć.

Użytkownik i uprawniony szef mogą zmieniać nazwę, cel, ikonę i kolejność. Operacje mają potwierdzony rezultat oraz zapis autora zmiany. Ponowienie tego samego żądania po utracie odpowiedzi nie tworzy drugiego biura.

### Członkowie i stanowiska

Widok zespołu pokazuje lidera oraz specjalistów z ich stanowiskami, przełożonym, stanem pracy i aktualnym zadaniem. Karta agenta zawiera cel roli, obowiązki, dozwolone narzędzia i zasoby, oczekiwany rezultat oraz zasady przekazania do przeglądu.

Lider zarządza i nadzoruje pracę. W interfejsie jego podstawowe działania to przydzielanie, śledzenie, zmiana wykonawcy, tworzenie brakującego specjalisty, zlecanie przeglądu i odbiór wyniku. Implementację, testy i inne czynności wykonawcze realizują specjaliści.

Domyślny sposób budowania zespołu to odrębni specjaliści i środowiska wykonania dla danego biura. Członkostwo jest wpisem organizacyjnym; kontrakt nie ogranicza tożsamości agenta do jednego biura. Dodanie istniejącego agenta pokazuje jego bieżące powiązania, a użytkownik lub szef jawnie wybiera dodanie do kolejnego biura albo zmianę przypisania. Interfejs nie kopiuje agenta automatycznie.

Współdzielona tożsamość nie nadaje automatycznie dostępu do zasobów wszystkich biur. Każdy aktywny przydział wskazuje biuro, zadanie, wątek, środowisko i zakres narzędzi. Konteksty wykonania pozostają odrębne; historia, pliki i wiadomości jednego biura nie przenikają do drugiego tylko dlatego, że wykonawca ma tę samą tożsamość. Udostępnienie materiału między biurami jest jawną operacją sprawdzaną przez hosta.

Przy aktywnej pracy zmiana przypisania nie zmienia kontekstu trwającego zadania. Host odmawia natychmiastowego przeniesienia albo wykonuje zaplanowane przejście po zakończeniu etapu. Interfejs pokazuje wynik i zachowuje właściwe przypisanie wcześniejszego zadania. Główny szef może nadzorować wszystkie dozwolone biura bez dodawania go jako zwykłego specjalisty do każdej listy.

## 5. Zawartość wybranego biura

Wybranie ikony ustawia zakres biura dla listy rozmów i obszarów projektu. Nagłówek pokazuje nazwę biura, cel i lidera. Nawigacja biura udostępnia zespół, rozmowy, zadania, workflow, materiały oraz aktywność, w zakresie wdrożonym i obsługiwanym przez hosta.

Zakres organizacyjny (`all`, `chief`, konkretne biuro) jest odrębny od strony aplikacji (`agents`, zadania, workflow i pozostałe istniejące strony). Identyfikatory biur nie stają się nowymi wartościami `PageRailPage`. Wejście do globalnych ustawień nie usuwa zapamiętanego biura. Strona zasobów obsługująca biura pokazuje aktywny zakres w nagłówku. Strona, która go jeszcze nie obsługuje, jest wyraźnie oznaczona jako globalna i nie udaje widoku ograniczonego do biura.

Przy pierwszym otwarciu aplikacja otwiera czat lidera, jeżeli istnieje i użytkownik ma do niego dostęp. Przy kolejnych otwarciach odtwarza ostatni dozwolony czat tego biura. Puste biuro lub brak dostępnego czatu pokazuje widok startowy biura. Czat z poprzedniego biura nie może wyglądać jak część nowego.

Zakres obejmuje spójnie:

- agentów, ich główne wątki i podwątki;
- kanały przypisane do biura;
- przypięte rozmowy, ukrytych agentów i pozycje archiwalne;
- foldery potrzebne do pokazania rozmów wewnątrz biura;
- liczniki nieprzeczytanych wiadomości i oczekujących odpowiedzi;
- wyniki wyszukiwania, wybór adresata i domyślne miejsce tworzenia nowego zasobu;
- zadania, przebiegi workflow, pliki i dziennik działań po wdrożeniu ich powiązania z biurem.

Globalne powiadomienie może otworzyć rozmowę innego biura. W takim przypadku aplikacja jawnie zmienia aktywne biuro i jego nagłówek. Wstecz i Dalej odtwarzają pełny cel nawigacji: host, biuro, agent lub kanał oraz wątek. Szkice wiadomości pozostają przypisane do właściwej rozmowy.

Polecenie „Oznacz jako przeczytane” w biurze dotyczy jego dostępnych rozmów. Wyszukiwanie wewnątrz biura domyślnie ogranicza zakres; świadome przejście do wyszukiwania globalnego jest osobną akcją z widoczną etykietą zakresu.

### „Wszyscy”

Istniejące wejście do wszystkich agentów pozostaje dostępne. „Wszyscy” oznacza wszystkie zasoby widoczne dla aktualnego użytkownika na aktywnym hoście. Zachowuje nieprzypisanych agentów i istniejące foldery, dzięki czemu wcześniejsza organizacja nie znika podczas wdrożenia biur.

Przełączenie na „Wszyscy” nie przenosi agentów, nie zmienia członkostwa i nie usuwa przypięć. Rozmowy pokazują przynależność do biura tam, gdzie jest potrzebna do rozróżnienia wyników. Archiwalne biura są domyślnie wydzielone do archiwum; agent zachowuje własną historię oraz jawne oznaczenie przynależności.

## 6. Model, konto i poziom rozumowania

Lider otrzymuje katalog zasobów dozwolonych w biurze. Wybiera dostawcę, konto, model i obsługiwany poziom rozumowania dla wykonawcy lub konkretnego zadania. Interfejs pokazuje ustawienie domyślne agenta oraz ewentualne nadpisanie dla aktywnego uruchomienia.

Karta zadania pokazuje faktycznie używaną konfigurację i krótką przyczynę wyboru lub zmiany. Zadania historyczne zachowują konfigurację swojego wykonania. Zmiana ustawień domyślnych nie przepisuje historii.

Zmiana dostawcy lub konta przy aktywnej pracy ma stan „Zastosuj po zakończeniu etapu”, jeżeli host obsługuje takie przejście. Interfejs nie sugeruje, że zmiana już nastąpiła. Brak odczytu limitu oznacza „Limit nieznany”; brak wyniku katalogu oznacza niedostępność danych, a nie brak modeli. Użytkownik może zmienić model głównego szefa przez istniejące ustawienia jego agenta.

## 7. Uprawnienia człowieka i agenta

| Działanie | Owner / admin z odpowiednim zakresem | Member | Główny szef / lider jako agent |
| --- | --- | --- | --- |
| Otworzenie widocznego biura i rozmów | Tak | Tylko dostępne zasoby | Według przyznanego zakresu narzędzi |
| Wybór głównego szefa | Tak, jawna zmiana przez człowieka | Nie | Nie |
| Utworzenie i konfiguracja biura | Tak | Tylko jeśli powstanie osobne jawne uprawnienie | Główny szef zgodnie z nadanym zakresem |
| Przypisanie lidera i zakresu jego zarządzania | Tak | Nie domyślnie | Główny szef w granicach upoważnienia |
| Tworzenie specjalistów i przydział zadań | Tak | Według istniejących praw i nowych jawnych grantów | Uprawniony lider we własnym biurze |
| Wybór konta/modelu/rozumowania wykonawcy | Tak | Według praw do danego agenta | Lider spośród zasobów dozwolonych w biurze |
| Archiwizacja i przywrócenie biura | Tak | Nie domyślnie | Tylko z osobnym przyznanym uprawnieniem |

Serwer decyduje o uprawnieniach przy wykonaniu operacji. Ukrycie przycisku w UI jest uzupełnieniem tej kontroli. Członek nie uzyskuje dostępu do głównego szefa lub pozostałych biur przez znajomość identyfikatora, wyszukiwarkę, przypięcie albo odnośnik.

Użytkownik widzący biuro, ale bez prawa jego konfiguracji, dostaje widok odczytu. Zmiana członkostwa, odwołanie uprawnień i zmiana roli w innej sesji aktualizują otwarty widok. Interfejs nie pokazuje nazw zasobów, do których dostęp został odebrany.

## 8. Archiwum, pauza i zatrzymanie

Archiwizacja biura zachowuje jego konfigurację, członkostwo, rozmowy, pliki, zadania i historię. Usuwa ikonę z listy aktywnych biur. Nie jest operacją usunięcia agentów.

Archiwizacja aktywnego biura pokazuje liczbę bieżących zadań i używa jednej określonej przez hosta polityki: najpierw zatrzymanie z potwierdzonym stanem, potem archiwizacja. Jeżeli nie uda się zatrzymać zadania, operacja raportuje konkretny wynik i nie oznacza całego biura jako bezczynnego. UI nie ukrywa nadal działającej pracy.

Przywrócenie odtwarza ikonę i organizację biura. Nie uruchamia samoczynnie dawnych zadań, harmonogramów ani kosztownych operacji. Wznowienie pracy jest odrębną akcją.

„Wstrzymaj”, „Zatrzymaj” i „Archiwizuj” mają różne znaczenie. Wstrzymanie blokuje rozpoczynanie nowych zadań według polityki schedulerów. Zatrzymanie obejmuje wskazane wykonania i ich podzadania. Archiwizacja zmienia dostępność przestrzeni w nawigacji. Komunikat końcowy wskazuje, co rzeczywiście udało się wykonać.

Jeżeli archiwizowane biuro było aktywne, aplikacja pozostaje w jego widoku z oznaczeniem „Archiwum” i dostępną akcją „Wszyscy”. Rozmowy i wyniki pozostają do odczytu, tworzenie zadań jest zablokowane. Przypięta na stałe ikona szefa i wejście do „Wszyscy” nadal pozwalają wyjść z archiwum. Przy kolejnym otwarciu aplikacji zapisany wybór zarchiwizowanego biura prowadzi do tego samego oznaczonego widoku, dopóki użytkownik ma do niego dostęp. To zachowanie jest wspólne na desktopie, w przeglądarce i w aplikacji mobilnej.

## 9. Stany i odzyskiwanie działania

| Stan | Zachowanie interfejsu |
| --- | --- |
| Wczytywanie organizacji | Szkielet lub neutralny stan ładowania; brak komunikatu, że nie ma biur |
| Host nie obsługuje funkcji | Zachowany dotychczasowy interfejs; brak niedziałających działań biur; informacja o wymaganej aktualizacji w ustawieniach |
| Nie wybrano szefa | Konfiguracja dla uprawnionego człowieka; stan informacyjny dla pozostałych |
| Szef usunięty lub niedostępny | Bez automatycznej podmiany; wybór zastępcy dostępny uprawnionemu człowiekowi |
| Brak biur | Stan startowy z działaniem utworzenia biura zgodnie z uprawnieniami |
| Biuro bez lidera lub specjalistów | Oddzielne, czytelne stany przygotowania z właściwą następną akcją |
| Błąd odczytu | Informacja i Ponów; istniejący stan pozostaje oznaczony jako nieaktualny |
| Błąd zapisu | Formularz i intencja użytkownika pozostają; brak fikcyjnego sukcesu i nowej ikony |
| Konflikt rewizji | Aktualna konfiguracja hosta oraz zachowany szkic zmiany do porównania |
| Host offline | Dostępna wcześniej zapisana kopia może być pokazana do odczytu zgodnie z istniejącą polityką cache; zmiany struktury są niedostępne |
| Zmiana hosta podczas odpowiedzi | Spóźniona odpowiedź poprzedniego hosta nie zmienia nowego widoku |
| Odebrany dostęp | Zamknięcie niedostępnej rozmowy i usunięcie danych z list zgodnie z istniejącym modelem sesji |
| Biuro zarchiwizowane z innego klienta | Uzgodniony przejściowy komunikat i aktualizacja zakresu bez kasowania szkicu rozmowy |
| Ponowienie po utracie odpowiedzi | Ta sama operacja nie tworzy drugiego biura, przypisania ani agenta |

Mutacje organizacji nie trafiają do niejawnej kolejki offline w pierwszej wersji. Po ponownym połączeniu klient odczytuje autorytatywny stan hosta. Odczyt offline nie jest podstawą do uruchamiania agenta ani do nadawania uprawnień.

## 10. Powierzchnie produktu i dostępność

### Desktop lokalny i joined desktop

Wspólny układ i zachowanie, z danymi z właściwego hosta. Kontekst organizacji jest ograniczony do aktywnego serwera. Osobne okno rozmowy pozostaje przypisane do swojego agenta; nie zamienia się w przeglądarkę całej organizacji.

### Web

Przeglądarkowy `WebWorkspace` korzysta z tego samego komponentu paska i sidebaru, ale ma własny adapter oraz stan. Musi obsłużyć te same operacje i zdarzenia, a działania uzależniać od capability hosta. Projekt desktopowy obejmuje szerokość 960 px i większą. Nie powstaje nowy wariant mobilny desktopowego DOM.

### Native mobile

Aplikacja mobilna otrzymuje natywny selektor biura i stałe wejście „Główny szef”. Wybranie biura ogranicza listę rozmów; otwarcie szefa prowadzi do jego głównego czatu. Węższy ekran może korzystać z arkusza wyboru zamiast pionowego paska. Dane, uprawnienia, archiwum i wynik operacji są wspólne z hostem, niezależnie od układu ekranu.

### Wspólne zasady

- Sterowanie klawiaturą, widoczny fokus, poprawne nazwy dostępności i jednoznaczny aktywny zakres.
- Nazwy użytkownika mogą być długie; skrócenie wizualne zachowuje pełną nazwę w dostępnej podpowiedzi.
- Jasny i ciemny motyw korzystają z tokenów projektu; znaczenie stanu nie zależy tylko od koloru.
- Teksty interfejsu pochodzą z `@openbot/i18n`; nazwy biur i agentów pozostają treścią użytkownika.
- Ruch respektuje ograniczenie animacji. Utworzenie biura w tle nie przechwytuje fokusu.
- Bez sztucznego procentu ukończenia projektu; pokazywać znane stany i policzalne zadania.

## 11. Mapa integracji w repozytorium

Poniższe ścieżki wskazują istniejące miejsca integracji z audytu. Nazwy nowych plików domeny ustala kontrakt backendu; nie należy traktować proponowanego komponentu UI jako opublikowanego API.

| Warstwa | Istniejące ścieżki | Odpowiedzialność podczas wdrożenia |
| --- | --- | --- |
| Wspólny pasek | `packages/ui/src/features/window/PageRail.tsx`, `packages/ui/src/features/window/page-rail.css` | Ikona szefa, grupa biur, stan aktywny, overflow i dostępność |
| Desktop adapter paska | `src/renderer/src/features/window/WorkspacePageRail.tsx` | Dane hosta, otwieranie szefa, zmiana biura i capability gate |
| Desktop zakres hosta | `src/renderer/src/app-providers.tsx`, `src/renderer/src/features/servers/server-scope.tsx` | Własność stanu organizacji i sprzątanie po zmianie hosta |
| Otwieranie rozmów | `src/renderer/src/navigation.tsx`, `src/renderer/src/features/agent-threads/agent-threads-context.tsx` | Otwarcie `MAIN_THREAD_ID`, historia nawigacji i zachowanie szkiców |
| Desktop sidebar | `src/renderer/src/features/sidebar/WorkspaceSidebar.tsx`, `src/renderer/src/features/sidebar/sidebar-context.tsx` | Spójna projekcja list w aktywnym zakresie |
| Wspólny sidebar | `packages/ui/src/features/sidebar/Sidebar.tsx`, `packages/ui/src/features/sidebar/sidebar-types.ts`, `packages/ui/src/features/sidebar/sidebar-scope.ts`, `packages/ui/src/features/sidebar/stores/data-store.ts` | Reużycie list, folderów, wyszukiwania i przypięć |
| Wybór agenta | `packages/ui/src/features/settings/AgentSelect.tsx` | Wzorzec istniejącego wyboru agenta |
| Web | `src/renderer/src/features/web-client/WebWorkspace.tsx`, `src/renderer/src/features/web-client/web-client-context.tsx`, `src/renderer/src/features/web-client/web-runtime.ts` | Transport, stan i podłączenie współdzielonego UI |
| Mobile | `apps/mobile/src/features/agents/components/chat-list-rail.tsx`, `apps/mobile/src/features/workspace/context/mobile-workspace-context.tsx`, `apps/mobile/src/features/workspace/model/sidebar-layout.ts` | Natywna nawigacja i ograniczenie danych do biura |
| Foldery | `src/backend/sidebar-layout-store.ts` | Zachowanie istniejącego layoutu i powiązań folderów |
| Host i transport | `src/main/ipc/agent-handlers.ts`, `src/main/team-api/`, `src/preload/`, `packages/contracts/src/team-protocol/`, `packages/team-client/src/` | Nowa domena, odrębne capability, autoryzacja i zgodność klientów |
| Preview | `src/renderer/src/preview/mock-openbot.ts`, `src/renderer/src/preview/mock-sidebar-layout.ts`, `src/renderer/src/preview/fixtures.ts` | Druga poprawna implementacja kontraktu i scenariusze |
| Storybook | `src/renderer/stories/` | Warianty wizualne na rzeczywistym shellu aplikacji |

## 12. Kolejność wdrożenia i odbiór UI

1. Fundament domeny i trwałego stanu, bez podłączenia nowej nawigacji do produkcji.
2. Kontrakty hosta, IPC, opcjonalne Team API, kontrola dostępu i wersji.
3. Wybór szefa oraz otwieranie jego głównego wątku na wszystkich właściwych klientach.
4. Ręczne tworzenie biur, ikony, przypisywanie zespołu i pełne filtrowanie widoków.
5. Narzędzia zarządcze agentów korzystające z tych samych operacji hosta.
6. Powiązanie zadań, workflow, modeli i zasobów z biurem oraz widoczny nadzór pracy.
7. Archiwum, zatrzymanie zespołu, odzyskiwanie po błędach i kompletna zgodność klientów.

Osobny wspólny komponent nawigacji biur może powstać po ustaleniu kontraktu, z typowanymi propsami i scenariuszami Storybook. Do chwili podłączenia transportu i autoryzacji jest prototypem. Nie należy uruchamiać widocznego dla użytkownika przycisku, którego działanie jest tymczasową atrapą.

Odbiór funkcji wymaga potwierdzenia zachowania: wybór szefa i biura po restarcie, synchronizacja dwóch klientów, odmowa zmiany bez uprawnień, brak wycieku między hostami i biurami, poprawne otwarcie głównego wątku, zachowanie wcześniejszych agentów i folderów, archiwizacja i świadome wznowienie. Sprawdzenia usług i Team API mają postać E2E z artefaktem wyniku. Storybook i instancja dev służą ocenie wyglądu. Nie dodawać testów jednostkowych odtwarzających markup, klasy ani animacje.
