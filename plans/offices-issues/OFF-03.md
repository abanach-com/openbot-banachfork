# [OFF-03][P0] Ikona głównego szefa, ikony biur i pełny kontekst nawigacji

**Zgłoszenie GitHub:** [#4](https://github.com/abanach-com/openbot-banachfork/issues/4)

**Plan nadrzędny:** https://github.com/abanach-com/openbot-banachfork/issues/1

**Status:** zaplanowane do implementacji.

## Cel

Wprowadzić układ wskazany przez użytkownika: stałe wejście do rozmowy głównego szefa przy górze lewego pionowego paska oraz osobne ikony biur. Wybór biura ma przełączać listę jego agentów i dostępnych miejsc pracy, a nie tylko zmieniać dekorację paska.

## Stan obecny i planowany

Istniejący `PageRail` zawiera nawigację aplikacji, a sidebar organizuje agentów i kanały w sekcjach. Nie są one jeszcze pełną domeną biur. Planowane rozszerzenie korzysta z katalogu hosta, respektuje capability i pozostawia dostęp do dotychczasowych ekranów wszystkich agentów, workflow, zadań, plików oraz ustawień. Obraz dostarczony w rozmowie służy jako referencja rozmieszczenia elementów; prywatnych treści, nazw ani załączników nie należy kopiować do issues ani fixtures.

## Zakres

- Umieścić „Głównego szefa” jako pierwszą funkcjonalną ikonę pod logo aplikacji.
- Udostępnić ręczny wybór istniejącego agenta jako szefa oraz wejście do istniejącego procesu tworzenia profilu. To użytkownik wybiera konto, model i poziom rozumowania; pusty stan nie narzuca konkretnego modelu.
- Po kliknięciu otwierać główną rozmowę wybranego szefa przez jawny wybór `MAIN_THREAD_ID`, z wyzerowaniem wyboru obcego podwątku lub kanału. Samo ustawienie `agentId` nie wystarcza, jeżeli aplikacja odtwarza ostatnio aktywny podwątek.
- Dodać wydzieloną, przewijaną grupę ikon biur z nazwami, kolorem, aktywnym stanem i informacją o wymaganej uwadze.
- Filtrować cały widok kontekstu biura: zwykłych i przypiętych agentów, kanały, wyniki wyszukiwania, wątki, liczniki oraz powiadomienia prowadzące do rozmowy.
- Zachować wybór hosta i biura oraz ostatnią rozmowę biura bez przenoszenia tego stanu między serwerami.
- Pokazać stany pustej konfiguracji, pustego biura, rozłączonego hosta, usuniętego szefa i odmowy zapisu.
- Wdrożyć odpowiednik wyboru biura w natywnej aplikacji mobile. Desktop i web korzystają ze współdzielonych komponentów; telefon ma własny natywny układ.
- Wszystkie teksty użytkownika dodać do katalogów i18n.

## Kryteria akceptacji

- [ ] Kliknięcie ikony szefa zawsze otwiera właściwego agenta i `MAIN_THREAD_ID`, także po wcześniejszym otwarciu jego podwątku lub przypiętego wątku.
- [ ] Ręczny wybór i zmiana szefa zapisują konfigurację hosta, zachowując profil, model i historię wskazanego agenta.
- [ ] Nowe biuro pojawia się bez restartu po potwierdzonym zapisie hosta.
- [ ] Zmiana biura filtruje również przypięte pozycje, wyszukiwanie i kanały.
- [ ] Agent będący członkiem dwóch biur jest widoczny w obu; wybór widoku nie przenosi automatycznie kontekstu wykonawczego jego zadania.
- [ ] Archiwizacja i przywrócenie mają przewidywalny wpływ na aktywną nawigację.
- [ ] Obsługa klawiatury, długich nazw i wielu ikon działa w obsługiwanych rozmiarach desktopu.
- [ ] Host bez capability nie oferuje niedziałających akcji.
- [ ] Desktop, web i mobile korzystają z tego samego zapisanego katalogu.

## Zależności

Wymaga [OFF-01](https://github.com/abanach-com/openbot-banachfork/issues/2) i [OFF-02](https://github.com/abanach-com/openbot-banachfork/issues/3). Ręczny wybór szefa należy do tego etapu UI; [OFF-04](https://github.com/abanach-com/openbot-banachfork/issues/5) dodaje jego uprawnione narzędzia zarządzania. Migrację dotychczasowych zespołów opisuje [OFF-12](https://github.com/abanach-com/openbot-banachfork/issues/13). Filtracja widoku jest funkcją organizacyjną; bezpieczeństwo danych realizuje [OFF-07](https://github.com/abanach-com/openbot-banachfork/issues/8).

## Miejsca integracji

- `packages/ui/src/features/window/PageRail.tsx` i `packages/ui/src/features/window/page-rail.css` — wspólny pasek.
- `src/renderer/src/features/window/WorkspacePageRail.tsx` — adapter desktopu.
- `packages/ui/src/features/sidebar/Sidebar.tsx`, `packages/ui/src/features/sidebar/sidebar-filtering.ts`, `packages/ui/src/features/sidebar/sidebar-list-filter.ts` — pełny zakres listy.
- `packages/ui/src/features/sidebar/SidebarPinnedGroup.tsx` i `packages/ui/src/features/sidebar/sidebar-pins.ts` — przypięte pozycje uwzględniające biuro.
- `src/renderer/src/features/sidebar/WorkspaceSidebar.tsx` i `src/renderer/src/features/sidebar/sidebar-context.tsx` — kontekst aplikacji.
- `src/renderer/src/features/agent-threads/agent-thread-tabs.ts` i `src/renderer/src/features/agent-threads/conversation-threads.ts` — jawne otwarcie głównego wątku.
- `src/renderer/src/features/web-client/` — klient przeglądarkowy.
- `apps/mobile/src/features/workspace/model/workspace-records.ts` i `apps/mobile/src/features/workspace/model/sidebar-layout.ts` — natywny kontekst.
- `apps/mobile/src/features/chat/components/chat-thread-menu.ts` — mobilne otwarcie `MAIN_THREAD_ID`.
- `src/renderer/stories/PageRail.stories.tsx` — przegląd wizualny.

## Testy i dowody

Scenariusz E2E powinien przełączać dwa biura, wspólnego członka, główny czat szefa, przypięty wątek i rezultat wyszukiwania. Asercje dotyczą wyboru i danych, nie klas CSS. Przygotować obrazy przed i po do przeglądu UI poza repozytorium oraz stany Storybook. Sprawdzić natywny mobile i dołączony host, zamiast uznawać wąski desktop za test telefonu.
