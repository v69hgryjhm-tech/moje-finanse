# Centrum zadłużenia (5.10.0)

## Inwentarz i decyzje integracyjne
- `v14a`: zachowany stan `moje-finanse-v14`, tablice `S.loans` i `S.finance.informalDebts`.
- `v62loanengine`: jedyne źródło zapisanych zdarzeń bankowych, salda oraz odsetek historycznych; wspólne funkcje odsetek i raty dla nowej prognozy. Rozdzielone daty rat i nadpłat pozostają.
- `v61loanslazy`, `v17loan`, `v47ux`: istniejące karty, harmonogramy, edycja i rejestr wpłat zachowane w zakładce Zobowiązania. Szczegóły ładowane na żądanie.
- `v33uxfix` i `v41suite`: stare panele długu nie są już renderowane; nowe centrum obsługuje te same obiekty i historię zobowiązań prywatnych.
- `v51control`: stary kalkulator konsolidacji nie jest renderowany. Zastępuje go wybór jednego lub wielu kredytów w nowym centrum.
- `v55lab` i `v56autopilot`: podglądy scenariuszy korzystają z nowej symulacji, stary osobny panel strategii zastąpiony skrótem. Laboratorium nadal służy analizie szerszych scenariuszy dochodów.
- `v63privatemonitor`, Start, kalendarz i Review zachowują swoje informacyjne podglądy. Dawne wejście `debt` przekierowuje do tej samej sekcji `loans`.
- `v50accounting`: wspólny generator XLSX (bez kopiowania kodu ZIP); eksport księgowy zachowuje dotychczasowe arkusze.
- `v64debt`: jedna nawigacja, symulacje prywatne i portfelowe, historia, cele, konsolidacja oraz prognozy. Nowe opcjonalne pola w starych obiektach prywatnych, osobny namespace `finance.debt64` tylko dla celu i zapisanych wariantów. Archiwum jest filtrem salda zero; dane nie są przenoszone ani usuwane automatycznie.
- Etat/PPK, Firma+ i klucz localStorage pozostają bez zmian.

## Założenia
Prognoza od bieżącej daty używa rzeczywistego salda i historii z silnika v62, dziennego naliczania odsetek (365 dni), rat wg dnia umowy, dodatkowych regularnych wpłat na koniec miesiąca i jednorazowych na wskazaną datę. Prognoza nie zapisuje wpłat. Brak planu prywatnego nie oznacza obowiązkowej raty ani daty spłaty. Przy braku pełnego harmonogramu lub po 600 miesiącach pokazujemy niepełną symulację, nie fikcyjną datę wyzerowania. Danych historycznych sprzed zarejestrowanego punktu bazowego nie rekonstruujemy. Konsolidacja jest szacunkiem dla stałej stopy i rat równych; prowizja i opłaty jednorazowe są płatne z góry.
