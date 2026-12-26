# CZÓŁKO!

Przeglądarkowa gra imprezowa po polsku, przygotowana jako responsywna aplikacja PWA.

## Uruchomienie

Aplikacja jest statyczna i nie wymaga backendu ani konta. Lokalnie uruchom serwer statyczny w katalogu projektu, np. `python -m http.server 8000`.

Aby opublikować ją jako stronę, włącz GitHub Pages w Settings → Pages → Deploy from a branch → `main` / root. Po publikacji adres będzie miał postać `https://tomaszlorens.github.io/czolko/`.

## Tryby gry

- **Gra drużynowa**: 2-4 drużyny, kolejno opisują hasła swojej drużynie. Punkty za odgadnięcia, możliwość pomijania haseł.
- **Klasyczne Czółko**: gracz trzyma telefon ekranem do pozostałych. Reszta opisuje hasło. Przyciski „Zgadłem” i „Pomiń” działają na każdym urządzeniu; na wspieranych urządzeniach można też włączyć sterowanie przechyleniem.

## Ustawienia

- Czas rundy: 30, 45, 60, 90 lub 120 sekund.
- W trybie drużynowym: 2-4 drużyny i 3, 5 lub 10 rund.
- Kategorie i poziom trudności.
- Losowanie bez powtórek aż do wyczerpania wybranej puli.

## Baza haseł i panel administracyjny

`words.json` zawiera ponad 1 000 unikalnych haseł w 22 kategoriach. W aplikacji kliknij ikonę koła zębatego w prawym górnym rogu, aby otworzyć panel zarządzania. Możesz dodawać, edytować i usuwać hasła, tworzyć kategorie, filtrować bazę oraz importować i eksportować pliki JSON. Zmiany zapisują się lokalnie w przeglądarce (localStorage), nie modyfikują automatycznie pliku w GitHub. Aby przenieść zmiany do repozytorium, wyeksportuj JSON i zastąp nim `words.json`. Import sprawdza format i usuwa duplikaty.

## Technologie

Vanilla HTML, CSS i JavaScript. PWA z manifestem i service workerem. Nie wymaga backendu ani konta użytkownika.

## Sterowanie przechyleniem

Czujnik orientacji jest aktywowany dopiero po kliknięciu przycisku zgody. W iOS Safari wymaga HTTPS i zgody użytkownika. Jeśli przeglądarka nie obsługuje czujnika, dostępne są przyciski ekranowe.
