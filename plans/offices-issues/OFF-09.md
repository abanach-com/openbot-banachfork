# [OFF-09][P1] Trwałe workflow i autonomia lidera z prawdziwym pochodzeniem operacji

**Zgłoszenie GitHub:** [#10](https://github.com/abanach-com/openbot-banachfork/issues/10)

**Plan nadrzędny:** https://github.com/abanach-com/openbot-banachfork/issues/1

**Status:** zaplanowane do implementacji.

## Cel

Lider ma sam budować i wykonywać plan pracy zespołu, zmieniać go po uzyskaniu nowych informacji oraz dodawać potrzebnych specjalistów. Postęp, zależności, wyniki i decyzje muszą przetrwać restart. Autonomia działa w ramach nadanego grantu, z zachowaniem rzeczywistego autora wywołania.

## Stan obecny i planowany

Kod zawiera workflow, przepływy rutyn, kolejki i narzędzia agentów. Część operacji zarządczych sprawdza, czy polecenie pochodzi od człowieka. Planowane rozszerzenie dodaje uprawnienie do określonych operacji w biurze. Nie należy oznaczać wiadomości lidera jako wiadomości użytkownika ani globalnie usuwać istniejących ograniczeń źródeł. Taki grant nie rozszerza automatycznie uprawnień do wysyłania zewnętrznych wiadomości lub innych działań wymagających osobnej zgody.

## Zakres

- Zadanie zawiera właściciela, biuro, projekt, wejścia, oczekiwane rezultaty, kryteria odbioru, zależności i stan.
- Obsłużyć pracę sekwencyjną, równoległą, blokady oraz oczekiwanie na konsultację lub review.
- Zapisać wersję planu oraz konfiguracje wykonania kroków.
- Pozwolić liderowi dodać specjalistę i nowe zadanie bez utraty zakończonych rezultatów.
- Określić bezpieczny moment zmiany aktywnego planu; trwające kroki zachowują jednoznaczną wersję wejść i konfiguracji.
- Zachować trwałe identyfikatory uruchomień, idempotencję operacji oraz obsługę niepewnego skutku po zerwaniu połączenia.
- Zapisywać stany oczekujące na człowieka, budżet, zasób i zależność; nie zastępować ich nieskończonym ponawianiem.
- Powiązać zatrzymanie, anulowanie i wznowienie z całym drzewem wykonania.

## Kryteria akceptacji

- [ ] Lider z grantem tworzy i zmienia workflow własnego biura z zachowaniem autorstwa agenta.
- [ ] Ten sam tekst od nieuprawnionego agenta, webhooka lub obcego biura jest odrzucany.
- [ ] Restart nie uruchamia ponownie kroku, którego skutek został już potwierdzony.
- [ ] Niepewny skutek operacji ma osobny stan i procedurę uzgodnienia zamiast automatycznego powtórzenia.
- [ ] Zmiana planu zachowuje wcześniejsze wyniki i ujawnia wpływ na zadania aktywne.
- [ ] Błąd zależności prowadzi do jawnego zatrzymania, pominięcia albo decyzji lidera.
- [ ] Anulowanie zapobiega nowym uruchomieniom potomków.
- [ ] Spóźniony wynik nie wznawia anulowanego workflow i nie zamyka nowszej wersji zadania.
- [ ] Jedno zadanie ma określonego właściciela oraz przewidziany sposób odbioru.

## Zależności

Wymaga [OFF-05](https://github.com/abanach-com/openbot-banachfork/issues/6), [OFF-06](https://github.com/abanach-com/openbot-banachfork/issues/7), [OFF-07](https://github.com/abanach-com/openbot-banachfork/issues/8) i [OFF-08](https://github.com/abanach-com/openbot-banachfork/issues/9). Silnik workflow i jego granty powstają niezależnie od narzędzi głównego szefa; [OFF-04](https://github.com/abanach-com/openbot-banachfork/issues/5) dołącza je przez późniejszą integrację. Odbiór rezultatów opisuje [OFF-10](https://github.com/abanach-com/openbot-banachfork/issues/11), a limity i zatrzymanie [OFF-11](https://github.com/abanach-com/openbot-banachfork/issues/12).

## Miejsca integracji

- `src/backend/workflows/workflow-tools.ts` i `src/backend/workflows/` — grafy oraz uruchomienia.
- `src/backend/routine-flows/routine-flows.ts` — istniejące przekazania między agentami.
- `src/backend/agent/openbot-tool-router.ts` i `src/backend/channel-management.ts` — kontrola pochodzenia wywołań.
- `src/backend/agent/drain-scheduler.ts`, `src/backend/agent/turn-lifecycle.ts` — kolejki i kończenie kroków.
- `src/main/team-api/route-workflows.ts` — uprawniona ścieżka zdalna.
- `packages/contracts/src/team-protocol/workflows-v1.ts` — wydany kontrakt do zachowania.

## Testy i dowody

Wykorzystać scenariusz oparty na `scripts/agent-workflow-gate-e2e.ts`, rozszerzony o dozwolony grant lidera i odmowy dla innych źródeł. E2E uruchamia graf, przerywa proces w trakcie kroku, wznawia, zmienia dalszy plan i anuluje drzewo. Raport powinien potwierdzać liczbę rzeczywistych wykonań oraz brak duplikatów i utraconych zależności. Zmiany formatu workflow muszą przejść przewidziany w repozytorium proces zgodności.
