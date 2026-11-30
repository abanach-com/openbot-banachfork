# [OFF-04][P0] Wybierany przez użytkownika główny szef i narzędzia zarządzania biurami

**Zgłoszenie GitHub:** [#5](https://github.com/abanach-com/openbot-banachfork/issues/5)

**Plan nadrzędny:** https://github.com/abanach-com/openbot-banachfork/issues/1

**Status:** zaplanowane do implementacji.

## Cel

Umożliwić użytkownikowi powierzenie zarządzania organizacją OpenBot wybranemu agentowi. Funkcja ma być niezależna od nazwy, dostawcy i modelu: użytkownik sam wybiera szefa oraz jego konto, model i poziom rozumowania. Przyjęcie roli ma prowadzić do odpowiedniego zakresu narzędzi, a nie tylko do zmiany opisu profilu.

## Stan obecny i planowany

Kod posiada narzędzia profili agentów, katalog modeli i kontrolowany router narzędzi. Nowy store potrafi zapisać `chiefAgentId`, ale to pole samo nie tworzy roli wykonawczej. Planowany jest pełny przepływ wyboru, zmiany oraz odwołania głównego szefa, połączony z narzędziami domeny biur i autoryzacją hosta. Nie zakładać, że wcześniejsze określenie „Astra” oznacza wymagany model.

## Zakres

- Wykorzystać ręczny wybór istniejącego agenta i proces tworzenia profilu dostarczone w [OFF-03](https://github.com/abanach-com/openbot-banachfork/issues/4); ten etap dodaje rzeczywiste narzędzia i granty wskazanego szefa.
- Zapisać wybór i pokazać jego nazwę oraz awatar w stałym miejscu nawigacji.
- Udostępnić odczyt struktury, tworzenie i zmianę biur, wskazanie lidera, przekazanie celu i kryteriów, odczyt postępu, zatrzymanie oraz archiwizację w dozwolonym zakresie.
- Udostępnić porządkowanie agentów, folderów, kanałów, wątków, workflow i rutyn przez istniejące usługi zgodnie z nadanym grantem. Zarządzanie aplikacją obejmuje organizację dostępnych funkcji, nie kończy się na katalogu biur.
- Używać tych samych usług domenowych co ręczne akcje użytkownika.
- Oznaczać rzeczywistego inicjatora każdej operacji i odróżniać konfigurację szefa od konfiguracji wykonawców.
- Pozostawić wybór modelu szefa pod kontrolą użytkownika; automatyczny routing zespołu nie może go nadpisywać.
- Logowanie nowych kont, wybór samego szefa i trwałe granty wykraczające poza jego przyznany zakres pozostawić użytkownikowi. Istniejące operacje wymagające uprawnienia człowieka zachowują właściwy mechanizm autoryzacji.
- Przekazywać prośby wymagające pracy technicznej do właściwego lidera lub specjalisty. Główny szef organizuje wykonanie i nadzoruje wynik.
- Zdefiniować zachowanie po usunięciu agenta, utracie połączenia konta i zmianie aktywnego hosta.
- Po odwołaniu roli zaktualizować zestaw narzędzi i unieważnić jej przyszłe zarządcze wywołania.

## Kryteria akceptacji

- [ ] Wybór działa dla co najmniej dwóch wspieranych konfiguracji bez specjalnego przypadku Astry.
- [ ] Użytkownik może zmienić szefa, zachowując biura, zespoły, zadania i historie rozmów.
- [ ] Wybranie agenta nie zmienia automatycznie jego dostawcy, konta lub modelu.
- [ ] Nowe biuro utworzone przez narzędzie pojawia się w tym samym katalogu i UI co biuro utworzone ręcznie.
- [ ] Szef może wykonać dozwoloną zmianę organizacji istniejących agentów, folderów, kanałów lub wątków i wskazać jej wynik; odmowa grantu jest zachowana.
- [ ] Nieudana konfiguracja lidera jest raportowana; nie pozostawia fałszywego komunikatu o gotowym zespole.
- [ ] Główny szef działa w zakresie bieżącego hosta, bez niejawnego zarządzania innym serwerem.
- [ ] Agent bez odpowiedniego grantu nie wykonuje operacji tylko przez znajomość nazwy narzędzia.
- [ ] Zmiana roli nie nadaje dostępu do sekretów ani nie omija istniejących kontroli kont i instalacji.

## Zależności

Wymaga [OFF-02](https://github.com/abanach-com/openbot-banachfork/issues/3), ręcznego wyboru z [OFF-03](https://github.com/abanach-com/openbot-banachfork/issues/4) oraz generycznych ról i grantów z [OFF-05](https://github.com/abanach-com/openbot-banachfork/issues/6). Główny szef korzysta z tego wspólnego mechanizmu w szerszym, jawnie nadanym zakresie hosta. Nadzór nad całym zespołem i stop dostarcza [OFF-11](https://github.com/abanach-com/openbot-banachfork/issues/12), a autonomiczną obsługę workflow [OFF-09](https://github.com/abanach-com/openbot-banachfork/issues/10).

## Miejsca integracji

- `src/backend/agent/profile-tools.ts` i `src/backend/agent/model-tools.ts` — istniejące ustawienia agenta.
- `src/backend/agent/openbot-tool-router.ts`, `src/backend/agent/tool-catalog.ts`, `src/backend/agent/tool-guidance.ts` — zakres narzędzi i instrukcje.
- `src/backend/openbot-tools.ts` — definicje operacji dostępnych modelom.
- `src/backend/agent-service.ts` — cykl życia profilu i wykonania.
- `src/backend/agent/sidebar-tools.ts`, `src/backend/channel-management.ts` i `src/backend/agent-tasks/agent-tasks.ts` — istniejące operacje organizacji agentów, kanałów i wątków.
- `src/backend/workflows/workflow-tools.ts`, `src/backend/routine-flows/routine-flow-tools.ts` i `src/main/ipc/routine-handlers.ts` — workflow i rutyny.
- `src/backend/offices/office-directory-actions.ts` — zapis wyboru i zmian biur.
- `src/renderer/src/features/agents/host-provider-accounts.ts` — istniejące dane kont w UI.

## Testy i dowody

Przeprowadzić E2E wyboru istniejącego agenta, zmiany modelu przez użytkownika, utworzenia biura przez dozwoloną operację i zmiany szefa podczas istnienia zespołów. Dodać przypadki odmowy dla dawnego szefa i niewłaściwego hosta. Raport powinien odróżnić zapis wyboru od rzeczywistego otrzymania narzędzi. Przy sprawdzaniu modeli użyć kontrolowanych providerów; płatne tury nie są warunkiem sprawdzenia samej autoryzacji.
