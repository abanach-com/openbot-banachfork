# [OFF-02][P0] Kontrakty biur, IPC, capability Team API V10 i autoryzacja hosta

**Zgłoszenie GitHub:** [#3](https://github.com/abanach-com/openbot-banachfork/issues/3)

**Plan nadrzędny:** https://github.com/abanach-com/openbot-banachfork/issues/1

**Status:** zaplanowane do implementacji.

## Cel

Udostępnić katalog biur wszystkim obsługiwanym klientom przez ten sam model operacji domenowych. Host pozostaje właścicielem danych i sprawdza uprawnienia wywołującego. Funkcja ma działać zarówno na lokalnym komputerze, jak i na dołączonym serwerze, bez zmiany znaczenia wydanych protokołów.

## Stan obecny i planowany

Obecny katalog biur z [OFF-01](https://github.com/abanach-com/openbot-banachfork/issues/2) nie ma publicznego transportu i sam nie autoryzuje aktorów. Repozytorium posiada typowane IPC, walidację zaufanego renderera, opcjonalne capabilities Team API i klientów desktop, web oraz mobile. Planowane jest dodanie odczytu, kontrolowanych mutacji i zdarzenia zmiany katalogu. Nazwa nowej capability zostanie ustalona zgodnie z konwencją repozytorium; jej miejsce w rejestrze ma być oznaczone `V10`.

## Zakres

- Dodać kontrakty zapytań, komend z oczekiwaną rewizją, wyników i błędów publicznych.
- Zarejestrować server-scoped endpointy IPC, dekodery preload i rzeczywistą implementację preview.
- Dodać trasę hosta oraz adaptery dołączonego desktopu, klienta web i natywnej aplikacji mobilnej.
- Sprawdzać pełny zestaw capabilities protokołu 10 przez istniejący mechanizm, uwzględniający baseline i `absent`.
- Uaktualnić rzeczywistą negocjację klientów objętych funkcją. Obecnie `TEAM_WEBRTC_CLIENT_PROTOCOL.maximum` wynosi 9, a `TEAM_WEB_CLIENT_PROTOCOL.maximum` wynosi 10. Nowa capability `V10` wymaga świadomej aktualizacji obsługi dołączonego desktopu i mobile, ich adapterów oraz fixtures; samo dopisanie flagi nie zapewnia zgodności funkcji między klientami.
- Pozostawić niezmienione listy i semantykę protokołów 9 i starszych oraz zachować 60-dniowe okno wsparcia.
- Przed mutacją potwierdzać host, tożsamość aktora, uprawnienia do zarządzania i uprawnienia do wskazywanych agentów. W pierwszym etapie mutacje należą do uprawnionego człowieka; delegowane role agentów są osobnym rozszerzeniem.
- Rozdzielić odczyt struktury, wybór głównego szefa, zmianę członków i archiwizację. Filtr klienta nie zastępuje autoryzacji.
- Dostarczać zdarzenia tylko do odpowiedniego hosta i uprawnionych odbiorców, z pełnym odświeżeniem po konflikcie.

## Kryteria akceptacji

- [ ] Ten sam zapis wykonany lokalnie i przez Team API daje ten sam stan domenowy.
- [ ] Nieuprawniony członek nie zmienia szefa ani członkostwa przez ręczne wywołanie trasy.
- [ ] Zmiana wybranego serwera nie kieruje komendy do poprzedniego hosta.
- [ ] Błędny znany payload jest odrzucany, a błędy nie ujawniają sekretów ani prywatnych ścieżek.
- [ ] Starszy host bez capability zachowuje dotychczasową pracę; klient ukrywa nieobsługiwaną akcję.
- [ ] Wydane listy capabilities, fixtures i kodeki zachowują swoje znaczenie.
- [ ] Desktop i mobile negocjują protokół 10 dla nowej capability, a obsługiwane starsze protokoły nadal działają. Nie wprowadzamy nowego numeru protokołu tylko dla tej funkcji.
- [ ] Równoległe edycje z dwóch klientów kończą się jawnym konfliktem lub poprawnym zastosowaniem kolejnej rewizji.
- [ ] Preview i Storybook otrzymują zachowanie zgodne z kontraktem, nie puste atrapy.

## Zależności

Wymaga [OFF-01](https://github.com/abanach-com/openbot-banachfork/issues/2). Dostarcza granicę dla [OFF-03](https://github.com/abanach-com/openbot-banachfork/issues/4) i [OFF-04](https://github.com/abanach-com/openbot-banachfork/issues/5). Delegowane uprawnienia liderów opisuje [OFF-05](https://github.com/abanach-com/openbot-banachfork/issues/6), a końcową zgodność [OFF-12](https://github.com/abanach-com/openbot-banachfork/issues/13).

## Miejsca integracji

- `packages/contracts/src/ipc-endpoints.ts` i `packages/contracts/src/ipc.ts` — typowane endpointy i API.
- `packages/contracts/src/team-protocol/current.ts`, `packages/contracts/src/team-protocol/v10.ts` i `packages/contracts/src/team-protocol/capability-limits.ts` — rejestr, negocjacja i zgodność.
- `packages/contracts/src/team-protocol/v10-webrtc-adapter.ts` oraz `packages/contracts/src/team-protocol/fixtures/v10/` — adapter i fixtures V10.
- `src/main/ipc/define-ipc-group.ts`, `src/main/ipc/scoped-handler.ts`, `src/main/ipc/route-to-server.ts` — rejestracja i wybór hosta.
- `src/main/team-api/route-sidebar-folders.ts` — przykład istniejącej trasy organizacyjnej.
- `src/preload/index.ts`, `src/renderer/src/preview/mock-openbot.ts` — most i preview.
- `packages/team-client/src/client-sync.ts`, `apps/mobile/src/features/workspace/model/team-events.ts` — synchronizacja klientów.

## Testy i dowody

Rozszerzyć właściwy scenariusz w stylu `scripts/team-api-routes-e2e.ts` o realne żądania hosta, role ludzi, niewłaściwy host, konflikty i zdarzenia. Użyć wzorca `scripts/team-protocol-v10-e2e.ts` dla negocjacji nowej capability. Testy granicy preload mogą korzystać z wyjątków przewidzianych w instrukcjach repozytorium. Zapisać raporty E2E; nie uznawać sprawdzenia samego IPC za ukończenie ścieżki zdalnej.
