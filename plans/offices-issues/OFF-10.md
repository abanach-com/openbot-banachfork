# [OFF-10][P1] Niezależne review wersji rezultatów i kontrolowany odbiór pracy

**Zgłoszenie GitHub:** [#11](https://github.com/abanach-com/openbot-banachfork/issues/11)

**Plan nadrzędny:** https://github.com/abanach-com/openbot-banachfork/issues/1

**Status:** zaplanowane do implementacji.

## Cel

Zespół ma sprawdzać konkretne wyniki innych agentów przed przyjęciem zadania. Lider organizuje przegląd i ocenia spełnienie wymagań na podstawie raportów, natomiast szczegółowy review, testy, poprawki i integrację wykonują odpowiedni specjaliści. Komunikat „gotowe” nie jest wystarczającym warunkiem zakończenia zadania.

## Stan obecny i planowany

Obecna aplikacja potrafi przechowywać rozmowy, pliki, zadania kanałów i wyniki workflow. Planowany mechanizm łączy je w wersjonowany rezultat z kryteriami odbioru, recenzentem i decyzją. Nie należy zakładać, że istniejący stan zakończenia tury providera dowodzi poprawności pracy lub zaliczenia przeglądu.

## Zakres

- Zdefiniować rezultat jako wskazanie wersji: commit, zestaw zmian, dokument, makieta, raport albo inne zarządzane materiały.
- Zapisać autora, zadanie, źródła oraz kryteria odbioru obowiązujące dla tej wersji.
- Umożliwić liderowi skierowanie pracy do recenzenta technicznego, UI/UX, QA lub innego specjalisty.
- Zapisać wynik: zaakceptowane, wymagane poprawki albo blokada, wraz z uzasadnieniem i dowodami.
- Utworzyć zadania poprawek powiązane z konkretnymi uwagami i ponownie sprawdzić zmienioną wersję.
- Oddzielić samokontrolę wykonawcy od wymaganego niezależnego przeglądu.
- Przy kodzie przekazywać integrację i rozwiązywanie konfliktów agentowi wykonawczemu; lider zachowuje rolę nadzorczą.
- Zachować istniejące uprawnienia repozytorium i wymagane zatwierdzenia przy operacjach zewnętrznych.

## Kryteria akceptacji

- [ ] Review jednoznacznie wskazuje ocenianą wersję rezultatu.
- [ ] Późniejsza zmiana materiałów nie dziedziczy automatycznie zatwierdzenia poprzedniej wersji.
- [ ] Wymagany niezależny recenzent ma odrębny przydział i kontekst od autora.
- [ ] Brak testu, błąd uruchomienia i test zakończony niepowodzeniem są rozróżniane w raporcie.
- [ ] Lider odbiera zadanie na podstawie zapisanych kryteriów i przeglądów, bez przejmowania implementacji.
- [ ] Reviewer otrzymuje odczyt właściwego rezultatu bez nadmiarowego zapisu do środowiska autora.
- [ ] Liczba rund poprawek jest ograniczona; przekroczenie prowadzi do decyzji, a nie wiecznej pętli.
- [ ] Zmiana recenzenta lub odstąpienie od wymagania jest zapisane jako decyzja uprawnionego aktora.
- [ ] Raport końcowy wskazuje zaakceptowane wersje, kontrole oraz pozostające ograniczenia.

## Zależności

Wymaga ról z [OFF-05](https://github.com/abanach-com/openbot-banachfork/issues/6), izolacji z [OFF-07](https://github.com/abanach-com/openbot-banachfork/issues/8), komunikacji z [OFF-08](https://github.com/abanach-com/openbot-banachfork/issues/9) oraz trwałych zadań z [OFF-09](https://github.com/abanach-com/openbot-banachfork/issues/10). Limity prób i audyt integruje [OFF-11](https://github.com/abanach-com/openbot-banachfork/issues/12).

## Miejsca integracji

- `src/backend/channel-store.ts` i `src/backend/channel-service.ts` — stan zadań i przekazywanie wyników.
- `src/backend/agent-tasks/agent-tasks.ts` — odrębne przydziały wykonawców i recenzentów.
- `src/backend/workflows/` — kroki review i decyzji.
- `src/backend/mailbox-store.ts` — wiadomości zawierające powiązania wyników i uwag.
- `src/main/ipc/attachment-handlers.ts` — istniejąca granica obsługi materiałów.
- `src/renderer/src/features/channels/` i `apps/mobile/src/features/channels/` — widok wyników oraz decyzji.

## Testy i dowody

Scenariusz E2E obejmuje autora, recenzenta, błąd, poprawkę i odbiór nowej wersji. Następnie zmienia artefakt po zatwierdzeniu i sprawdza, że wcześniejsza decyzja nie zalicza nowszego wyniku. Osobno sprawdzić fałszywe „zrobione”, niedostępny materiał, brak wyników testów i przekroczenie limitu poprawek. Raport zachowuje identyfikatory wersji oraz decyzji. Testy nie oceniają jakości projektu przez sam tekst odpowiedzi modelu; wymagają obserwowalnego rezultatu i kryteriów.
