# MotoExpert: źródła danych katalogowych

MotoExpert wykorzystuje dane z projektu [vehicle-makes-models](https://github.com/gor3a/vehicle-makes-models).

Dane katalogowe (marki, modele, generacje i warianty silników) pochodzą ze zbioru vehicle-makes-models. Według informacji autorów zbiór został opracowany i znormalizowany na podstawie publicznie dostępnych informacji z autoevolution.com. Dodatkowe wpisy dotyczące rynku egipskiego są autorską kuracją projektu vehicle-makes-models.

**Licencja danych: Open Database License (ODbL) v1.0.** Pełny tekst: https://opendatacommons.org/licenses/odbl/1-0/

Kod projektu źródłowego poza katalogiem danych jest udostępniony na licencji MIT. Licencje kodu i danych są odrębne.

MotoExpert pobiera pliki JSON poszczególnych marek na żądanie z repozytorium źródłowego. Nie kopiuje zbiorczego pliku all.json. Dane mogą być niepełne, zawierać braki lub różnice rynkowe. Nie stanowią dokumentacji producenta ani podstawy do potwierdzenia zgodności części, kodów silników lub procedur naprawczych.

Zmiany w MotoExpert: dane są mapowane do selektorów marki, modelu, generacji i wariantów silnika. Źródłowy zbiór pozostaje dostępny pod powyższym adresem i na warunkach ODbL.
