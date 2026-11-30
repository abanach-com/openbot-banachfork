# [OFF-08][P1] Komunikacja biura, wątki zadaniowe i wydzielona wiedza projektu

**Zgłoszenie GitHub:** [#9](https://github.com/abanach-com/openbot-banachfork/issues/9)

**Plan nadrzędny:** https://github.com/abanach-com/openbot-banachfork/issues/1

**Status:** zaplanowane do implementacji.

## Cel

Umożliwić agentom współpracę jak w rzeczywistym zespole: zadawać konkretne pytania, przekazywać wyniki, zgłaszać blokady i prowadzić przeglądy. Rozmowy muszą mieć właściwego odbiorcę oraz związek z biurem, projektem i zadaniem. Wiedza potrzebna do pracy pozostaje dostępna po restarcie i zmianie modelu.

## Stan obecny i planowany

OpenBot ma skrzynkę wiadomości agentów, kanały, wątki i pamięć. Istniejące mechanizmy należy rozszerzyć o kontekst biura i przydziału, zamiast uruchamiać drugą niezależną komunikację. Samo przypisanie agenta do biura nie wydziela pamięci profilu ani jego historii. Planowane jest rozróżnienie informacji prywatnych przydziału, wspólnych ustaleń projektu i materiałów jawnie przekazanych między biurami.

## Zakres

- Kanał zespołu biura, wątki projektu oraz wątki zadania, konsultacji i przeglądu.
- Rodzaje komunikatów: zlecenie, pytanie, blokada, wynik, prośba o review i decyzja.
- Powiązanie każdej wiadomości roboczej z identyfikatorem zadania i, gdy potrzebne, wersją rezultatu.
- Kierowanie odpowiedzi do właściwej rozmowy i aktywnego przydziału, również gdy agent jest członkiem kilku biur.
- Przechowywanie wymagań, uzgodnień, decyzji i standardów projektu z informacją o źródle.
- Kontrolowane przekazanie kontekstu przy zastępstwie, zmianie modelu i wznowieniu.
- Zachowanie rzeczywistego pochodzenia wiadomości: człowiek, agent, workflow, rutyna lub źródło zewnętrzne.
- Uruchamianie agentów po zdarzeniach wymagających ich działania; zwykłe potwierdzenia i informacje nie tworzą łańcucha odpowiedzi.

## Kryteria akceptacji

- [ ] Konsultacja trafia do właściwego specjalisty i jej wynik wraca do zleceniodawcy oraz zadania.
- [ ] Wiadomość z biura A nie jest wczytywana do zadania tego samego agenta w biurze B.
- [ ] Zwykłe potwierdzenie nie uruchamia kolejnego potwierdzenia.
- [ ] Powtórzona dostawa wiadomości nie tworzy drugiego zadania ani podwójnego wyniku.
- [ ] Pamięć i historia są filtrowane po uprawnionym zakresie również podczas wyszukiwania.
- [ ] Polecenie agenta zachowuje jego autorstwo i nie jest przedstawiane jako polecenie użytkownika.
- [ ] Nowy wykonawca otrzymuje wymagania, aktualne ustalenia i materiały, bez obowiązku odtwarzania całej historii wszystkich agentów.
- [ ] Udostępnienie materiału innemu biuru jest jawne i możliwe do prześledzenia.

## Zależności

Wymaga [OFF-02](https://github.com/abanach-com/openbot-banachfork/issues/3) i granic z [OFF-07](https://github.com/abanach-com/openbot-banachfork/issues/8). Role odbiorców określa [OFF-05](https://github.com/abanach-com/openbot-banachfork/issues/6). Stan zadań i przeglądy integrują odpowiednio [OFF-09](https://github.com/abanach-com/openbot-banachfork/issues/10) i [OFF-10](https://github.com/abanach-com/openbot-banachfork/issues/11).

## Miejsca integracji

- `src/backend/mailbox-store.ts` i `src/backend/mailbox-delivery-gate.ts` — dostarczenie i kontrola wiadomości.
- `src/backend/channel-store.ts`, `src/backend/channel-service.ts`, `src/backend/channel-management.ts` — kanały i ich zmiany.
- `src/backend/agent-threads/agent-thread-store.ts` i `src/backend/agent-tasks/agent-tasks.ts` — wątki wykonawcze.
- `src/backend/agent-memory-store.ts`, `src/backend/channel-memory-store.ts`, `src/backend/agent/memory-review.ts` — pamięć i jej aktualizacja.
- `src/renderer/src/features/channels/` oraz `apps/mobile/src/features/channels/` — prezentacja rozmów.

## Testy i dowody

Rozszerzyć właściwe scenariusze na wzór `scripts/agent-threads-messaging-e2e.ts`, `scripts/agent-threads-routing-e2e.ts` i `scripts/mailbox-reconcile-e2e.ts`. Sprawdzić konsultację dwóch specjalistów, odpowiedź po restarcie, zarchiwizowany wątek, duplikat dostawy i wspólnego członka dwóch biur. Osobny przypadek ma potwierdzić brak pętli potwierdzeń oraz brak wycieku wyników wyszukiwania pamięci. Raport opisuje wiadomości i stany, bez ujawniania sekretów.
