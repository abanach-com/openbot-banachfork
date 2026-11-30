# Import zespołu do budowy biur w OpenBot

Paczka zawiera siedem profili do pracy nad `abanach-com/openbot-banachfork`. Lider prowadzi ten projekt i zajmuje się wyłącznie zarządzaniem. Głównego szefa całego OpenBot oraz jego model nadal wybiera użytkownik.

Profile są przeznaczone do Twojego obecnego OpenBot; lider prowadzi wszystkie zadania #2–#13 także po pierwszej fali, aż do zweryfikowanej integracji aplikacji.

## Jak zaimportować

1. Otwórz **Ustawienia serwera → Import → Grok Bot → Wybierz plik eksportu** i wskaż `openbot-project-team.zip` bez rozpakowywania.
2. Sprawdź podgląd siedmiu agentów, zaznacz wszystkie profile i wybierz przycisk **Importuj**. „Grok Bot” to obecna ścieżka do importera tego formatu; gotowa paczka nie wymaga uruchamiania agenta eksportującego.
3. **Przed pierwszą pracą** ustaw u każdego agenta własne konto, dostępną wersję modelu i obsługiwany wysiłek w **Ustawienia → Mózg → Model agenta**. Zwykły import profili nie ustawia modelu, konta ani wysiłku; początkowo obowiązują ustawienia hosta.
4. Utwórz folder **OpenBot — Budowa biur** i przenieś do niego siedem profili. Współpraca korzysta z bezpośrednich wiadomości; paczka nie tworzy kanałów.
5. Ustal dostęp wykonawców do repozytorium i oddzielne worktree zgodnie z [TEAM_GUIDE.md](TEAM_GUIDE.md). Następnie wklej zawartość [START.txt](START.txt) do czatu **Biura — Lider projektu**.

## Zalecany przydział modeli

| Profil | Rodzina | Wysiłek |
| --- | --- | --- |
| Biura — Lider projektu | Astra | `high` |
| Biura — Backend i kontrakty | Sol | `high` |
| Biura — UI i UX | Terra | `high` |
| Biura — Klienci i mobile | Sol | `high` |
| Biura — Security i review architektury | Astra | `ultra` |
| Biura — QA i integracja | Sol | `high` |
| Biura — Dokumentacja i onboarding | Luna | `low` |

To punkt startowy, nie gwarancja dostępności lub wynik porównania wydajności. Wybierz rzeczywiste modele z katalogu swojego konta. `high` oznacza Wysoki, `ultra` — Ultra, a `low` — Niski. Jeżeli model nie obsługuje danego wysiłku, wybierz dostępny wariant i odnotuj zmianę. W paczce nie ma identyfikatorów modeli, kont ani sekretów.

## Instrukcje i pierwsze zadania

Każdy profil otrzymuje dwa pliki w swoim obszarze roboczym:

- `imported/INSTRUCTIONS.md` — pełne instrukcje roli z dokumentu źródłowego;
- `imported/FIRST_TASK.md` — pierwsze zadanie dla tej roli.

Opis profilu poleca przeczytać pełne instrukcje przed pracą. Importowane pliki są materiałami w obszarze roboczym; **nie zastępują automatycznie instrukcji systemowych**. Pierwsze zadania nie uruchamiają się podczas importu. Paczka nie zawiera rutyn ani kanałów. Dalszą pracę przydziela użytkownik lub lider w dostępnym, uprawnionym zakresie.

**Nie importuj ponownie tej samej paczki, aby aktualizować profile.** Import dodaje nowych agentów i może utworzyć duplikaty; istniejące profile edytuj osobno.

Same instrukcje i worktree nie tworzą egzekwowanych sandboxów ani uprawnień. To zespół wdrażający funkcję biur, a nie gotowa implementacja biur, ikon i autonomicznego szefa aplikacji. Pełny plan, własność plików, warunki odbioru i komunikacja są w [TEAM_GUIDE.md](TEAM_GUIDE.md). Ścieżki repozytorium w tym przewodniku odnoszą się do repozytorium projektu.
