# [OFF-11][P0] Limity zespołów, budżety, zatrzymanie drzewa i nadzór nad biurami

**Zgłoszenie GitHub:** [#12](https://github.com/abanach-com/openbot-banachfork/issues/12)

**Plan nadrzędny:** https://github.com/abanach-com/openbot-banachfork/issues/1

**Status:** zaplanowane do implementacji.

## Cel

Utrzymać autonomiczną pracę zespołów w przyznanych granicach i zapewnić użytkownikowi wiarygodną kontrolę. Główny szef oraz lider widzą postęp, blokady, wymagane decyzje i wykorzystanie zasobów. Użytkownik może zatrzymać jedno biuro wraz z całą jego pracą potomną, zachowując działanie pozostałych.

## Stan obecny i planowany

Istnieją limity równoległych tur, bramki limitów providera i pule kont. Nie stanowią jeszcze pełnej polityki całego drzewa agentów konkretnego biura. Planowane są limity organizacyjne, rezerwacje zasobów, zapis decyzji oraz wspólny mechanizm stop. Podstawowe limity i zatrzymanie są wymagane przed uruchomieniem autonomicznego tworzenia zespołów; rozbudowany panel może być dostarczony później.

## Zakres

- Limity liczby agentów, głębokości delegowania, aktywnych tur, prób, czasu i rund review, obejmujące wszystkich potomków.
- Budżety biura oraz kontrola wspólnych zasobów kont używanych przez wiele biur.
- Rozróżnienie zmierzonego wykorzystania, oszacowania, rezerwacji i nieznanego kosztu. Wskazanie modelu rozliczania bez udawania salda nieudostępnionego przez providera.
- Atomowe dopuszczanie nowych uruchomień, zwalnianie rezerwacji i odzyskiwanie ich po awarii.
- Stop, anulowanie, wznowienie i archiwizacja z jednoznacznym wpływem na kolejki, aktywne procesy i dalsze zadania.
- Historia tworzenia agentów, nadania i odebrania uprawnień, zmiany modelu, planu i decyzji odbioru.
- Panel użytkownika z aktywnymi zadaniami, blokadami, oczekującymi przeglądami, stanem kont i przyczyną wstrzymania.

## Kryteria akceptacji

- [ ] Limit tworzenia obejmuje podagentów tworzonych przez wszystkich liderów niższych poziomów.
- [ ] Dwaj liderzy nie rezerwują jednocześnie tego samego ostatniego slotu.
- [ ] Stop biura blokuje nowe uruchomienia i obejmuje istniejące zadania oraz procesy potomne.
- [ ] Spóźnione zdarzenie nie wznawia zatrzymanego biura.
- [ ] Wznowienie jest jawną operacją i nie usuwa historii poprzedniego zatrzymania.
- [ ] Stop biura A nie zatrzymuje niepowiązanej pracy biura B na tym samym koncie.
- [ ] Nieznane wykorzystanie nie jest wyświetlane jako zero ani jako nieograniczony zasób.
- [ ] Przy zadaniu widać rzeczywistą konfigurację i przyczynę wyboru lub zmiany.
- [ ] Każda operacja zarządcza ma inicjatora, zakres, wynik i czas, z redakcją sekretów.
- [ ] Postęp w UI wynika ze stanu zadań; aplikacja nie generuje pozornych procentów.

## Zależności

Podstawy wymagają [OFF-01](https://github.com/abanach-com/openbot-banachfork/issues/2) i [OFF-02](https://github.com/abanach-com/openbot-banachfork/issues/3). Integracje dotyczą [OFF-05](https://github.com/abanach-com/openbot-banachfork/issues/6), [OFF-06](https://github.com/abanach-com/openbot-banachfork/issues/7), [OFF-09](https://github.com/abanach-com/openbot-banachfork/issues/10) i [OFF-10](https://github.com/abanach-com/openbot-banachfork/issues/11). Minimalny stop i limity są bramką wydania autonomii, nawet jeżeli pełny panel nadzoru jest jeszcze planowany.

## Miejsca integracji

- `src/backend/agent/turn-slots.ts`, `src/backend/agent/memory-hold.ts` i `src/backend/agent/drain-scheduler.ts` — dopuszczanie pracy.
- `src/backend/agent/usage-limit-gate.ts`, `src/backend/agent/provider-account-pool.ts`, `src/backend/agent/usage-pricing.ts` — istniejące zasoby i ich dane.
- `src/main/host-turn-limits-preference-store.ts` — ustawienia hosta.
- `src/main/team-api/route-host-turn-limits.ts` — zdalna kontrola.
- `packages/contracts/src/team-protocol/server-audit-v1.ts` — istniejąca powierzchnia audytu do uwzględnienia.
- `src/backend/agent/turn-lifecycle.ts` — zakończenie i anulowanie tur.

## Testy i dowody

E2E powinno uruchomić dwa biura i wielopoziomowe drzewo zadań na wspólnym koncie, wyczerpać limit, zatrzymać jedno biuro i dostarczyć spóźnione wyniki. Sprawdzić wznowienie po restarcie oraz zwolnienie zarezerwowanego slotu. Wzorcem dostępnych harnessów są `scripts/usage-limit-idle-recheck-e2e.ts` i `scripts/channel-usage-limit-e2e.ts`. Raport ma wskazywać liczbę rzeczywistych uruchomień, stan kolejek, rezerwacje i zakres zatrzymania, bez płatnych długotrwałych benchmarków.
