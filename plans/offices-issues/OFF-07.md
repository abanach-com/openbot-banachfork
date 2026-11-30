# [OFF-07][P0] Rzeczywiste sandboxy i dostępy ograniczone do biura oraz zadania

**Zgłoszenie GitHub:** [#8](https://github.com/abanach-com/openbot-banachfork/issues/8)

**Plan nadrzędny:** https://github.com/abanach-com/openbot-banachfork/issues/1

**Status:** zaplanowane do implementacji.

## Cel

Egzekwować zakres pracy agenta na poziomie wykonania: plików, procesów, narzędzi, przeglądarki i poświadczeń. Specjalista pracuje nad przypisanym obszarem, a do przeglądu cudzej pracy otrzymuje udostępnioną wersję rezultatu. Granice muszą działać niezależnie od instrukcji modelu i aktualnego widoku sidebaru.

## Stan obecny i planowany

Repozytorium ma implementacje sandboxów providerów oraz ustawienia workspace i dodatkowych folderów. Ich gwarancje wymagają sprawdzenia dla konkretnej platformy i wykonawcy. Katalog biur jest metadanymi organizacyjnymi: członkostwo, folder lub osobna gałąź Git same nie zapewniają izolacji. Ten etap projektuje i wdraża zakres wykonania związany z biurem i zadaniem oraz odróżnia go od profilu agenta.

## Zakres

- Wyznaczać dozwolone korzenie odczytu i zapisu, operacje wykonawcze, narzędzia oraz dostępne poświadczenia dla konkretnego przydziału.
- Oddzielić prywatne środowisko wykonawcy od publikowanych materiałów projektu i wyników przeznaczonych do review.
- Kontrolować terminal, procesy potomne, ścieżki i dowiązania, serwery MCP, profile przeglądarki oraz narzędzia Computer Use.
- Wyłączyć wykonawcze możliwości lidera zgodnie z jego rolą, pozostawiając kontrolowane operacje tworzenia instrukcji i konfiguracji.
- Obsłużyć agenta będącego członkiem kilku biur przez odrębne konteksty i środowiska aktywnych przydziałów. W wersji pierwszej wspólna tożsamość nie oznacza wspólnego sandboxa, historii modelu ani zestawu sekretów.
- Jawnie opisywać poziom ochrony dostępny na Windows, macOS i Linux. Brak wymaganej gwarancji blokuje taki przydział zamiast przełączać go automatycznie na pełny dostęp.
- Zachować granicę Electron renderer/main i dotychczasową ochronę poświadczeń.

## Kryteria akceptacji

- [ ] Agent biura A nie zapisuje ani nie odczytuje nieudostępnionych materiałów biura B przez żadną dostępną ścieżkę narzędziową.
- [ ] Zapis jest ograniczony do zadania; odczyt artefaktu review nie nadaje prawa zmiany źródła.
- [ ] Nie można rozszerzyć dostępu przez zagnieżdżonego agenta lub wiadomość kolegi.
- [ ] Wspólny katalog i host-global MCP nie omijają kontroli biura.
- [ ] Zmiana roli lub odebranie grantu wpływa na przyszłe uruchomienia i przewidzianą obsługę aktywnych procesów.
- [ ] Ten sam agent w dwóch biurach otrzymuje rozdzielone materiały i konfiguracje wykonania.
- [ ] Nieobsługiwana platforma lub niedziałający sandbox daje jawny stan blokady.
- [ ] Logi oraz komunikaty odmów nie ujawniają tokenów, kluczy ani zawartości cudzych plików.

## Zależności

Wymaga modelu [OFF-01](https://github.com/abanach-com/openbot-banachfork/issues/2) i granicy hosta z [OFF-02](https://github.com/abanach-com/openbot-banachfork/issues/3). Kontrakty ról z [OFF-05](https://github.com/abanach-com/openbot-banachfork/issues/6) są wejściem polityki. Ten etap jest warunkiem autonomicznego wykonywania zadań z [OFF-09](https://github.com/abanach-com/openbot-banachfork/issues/10), a nie późniejszym dodatkiem wizualnym.

## Miejsca integracji

- `src/backend/agent/workspace-sandbox.ts` i `src/backend/claude-workspace-sandbox.ts` — istniejące ograniczenia wykonawców.
- `src/backend/agent/thread-lifecycle.ts` i `src/backend/agent/drain-scheduler.ts` — rozpoczęcie i wznowienie wykonania.
- `src/backend/agent/mcp-tools.ts` i `src/backend/agent/openbot-tool-router.ts` — dostęp do narzędzi i konfiguracji.
- `src/main/ipc/agent-folder-handlers.ts` — jawne zarządzanie folderami.
- `packages/contracts/src/team-protocol/browser-profiles-v1.ts` i `packages/contracts/src/team-protocol/agent-folders-v1.ts` — istniejące kontrakty ochrony i konfiguracji.

## Testy i dowody

Użyć scenariuszy E2E opartych na rzeczywistych adapterach, z oddzielnymi katalogami A i B oraz kontrolowanymi poświadczeniami. Sprawdzić zapis poza zakresem, dostęp przez dowiązanie, MCP, proces potomny i drugi przydział tego samego agenta. Przykładami istniejących harnessów są `scripts/muse-workspace-roots-e2e.ts` i `scripts/agent-mcp-tools-e2e.ts`. Raport ma wskazywać sprawdzone platformy i nieweryfikowane ograniczenia; samo ukrycie narzędzia w UI nie zalicza testu.
