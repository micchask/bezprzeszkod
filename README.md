# BezPrzeszkód

**Trasy piesze bez schodów w Krakowie dla osób na wózkach, rodziców z wózkami i seniorów.**

![Pokaz aplikacji: wybór profilu, trasa Rynek → Wawel, porównanie wariantów, nawigacja](docs/img/app-demo.gif)

Popularne mapy pokazują najkrótszą trasę pieszą. BezPrzeszkód pokazuje trasę, którą da się przejechać:
każdy odcinek chodnika ma koszt zależny od schodów, krawężników, nachylenia i nawierzchni,
a profil użytkownika decyduje, co jest utrudnieniem, a co blokadą.

| Rynek Główny → Wawel | Trasa najkrótsza | Trasa BezPrzeszkód (profil „wózek”) |
|---|---|---|
| Długość | 1,07 km | 1,70 km |
| Czas przejścia | 20 min | 32 min |
| Schody | 2 odcinki | 0 |
| Maks. nachylenie | 10,8% | 8,2% |
| Bruk | 764 m | 222 m |
| Wynik dostępności | 36/100 | 70/100 |

## Wyróżnienia

- **3. miejsce w sekcji V** (geodezja, kartografia i informatyka geoprzestrzenna) na 67. Barbórkowej
  Konferencji Studenckich Kół Naukowych AGH, 7.12.2026.
- **Referat w konkursie kół naukowych** na XI Forum Uni-Biznes „Geodezja – Przedsiębiorcy – Studenci”
  (GPS), 11.12.2026, Wydział Geodezji Górniczej i Inżynierii Środowiska AGH (8 referatów z całej Polski).
- **HackYeah 2026** (3–4.10.2026, Kraków), wyzwania „Kraków bez barier” i Smart City. Tu powstał kod.

Referat na obu konferencjach: *„Miasto Bez Przeszkód – koncepcja aplikacji webowej do wyznaczania trasy
dla osób o ograniczonej mobilności”*, Koło Naukowe KNIGP HyperSpec AGH, opiekun: dr inż. Ewa Głowienka.
Prezentacja: [`docs/prezentacja.pdf`](docs/prezentacja.pdf).

## Problem

W Polsce żyje **5,4 mln osób z niepełnosprawnościami** (14,3% ludności) i **7,9 mln seniorów** (21,1%)
(GUS, NSP 2021). Dla nich najkrótsza trasa bywa nieprzejezdna: z Rynku na Wawel najkrótszy wariant ma
**2 odcinki schodów i 764 m bruku**. Trasa bez schodów istnieje, ale żadna popularna mapa jej nie pokazuje.

Dane o dostępności są rozproszone (OpenStreetMap, deklaracje dostępności w BIP, wiedza mieszkańców),
niepełne i rzadko potwierdzane. Brak informacji bywa traktowany jak „dostępne”, a bariery chwilowe
(niedziałająca winda, remont chodnika) nie trafiają nigdzie.

## Jak to działa

- **Routing pod potrzeby użytkownika.** Graf chodników z OSM; koszt odcinka zależy od schodów,
  krawężników, nachylenia (z NMT 1 m) i nawierzchni. Za wysoki krawężnik lub schody bez rampy
  = odcinek nieprzejezdny dla danego profilu.
- **Profile jako preferencje, nie diagnozy.** Wózek, wózek dziecięcy, senior, turysta, bez profilu.
  Każdy profil to zestaw ustawień, które można zmienić. Nie pytamy o niepełnosprawność.
- **Trzy warianty z wyjaśnieniem.** Najbardziej dostępna, najkrótsza, kompromis; porównanie
  (długość, czas, schody, bruk, wynik dostępności) i opis krok po kroku.
- **Pochodzenie każdej informacji.** Każda cecha miejsca i odcinka ma źródło, datę pobrania
  lub potwierdzenia, pewność i status: potwierdzone, niepotwierdzone, sprzeczne, nieaktualne.
- **Zgłoszenia mieszkańców.** Anonimowe zgłoszenie bariery, potwierdzanie przez innych;
  potwierdzona bariera zmienia trasę.
- **Widok dla miasta.** Dashboard najczęstszych problemów i mapa braków danych.

**Te same ulice, inne koszty.** Koszt odcinka = długość × mnożniki kar; bariera krytyczna = odcinek nieprzejezdny.
Trasę wybiera algorytm Dijkstry. Wartości z [`backend/app/routing/profiles.py`](backend/app/routing/profiles.py):

| Profil | Schody | Maks. nachylenie | Maks. krawężnik | Bruk | Nawierzchnia nieutwardzona |
|---|---|---|---|---|---|
| Wózek | omijane | 6% | 2 cm | ×4 | ×6 |
| Wózek dziecięcy | omijane (dopuszczone z szynami) | 10% | 5 cm | do ×2 | ×2 |
| Senior | omijane | 8% | 5 cm | ×1,5 | ×1,5 |
| Spacer | dozwolone | bez limitu | bez limitu | bez kary | bez kary |

Każdy odcinek jest **przejezdny** (koszt = długość), **utrudniony** (bruk, brak danych, nachylenie
ponad limit profilu: koszt rośnie) albo **zablokowany** (schody bez rampy, za wysoki krawężnik,
nachylenie ponad 15%). Gdy nie ma drogi bez przeszkód, aplikacja prowadzi jak najbliżej celu.

![Warianty trasy Rynek → Wawel: najbardziej dostępna, najkrótsza, kompromis](docs/img/trasy-warianty.jpg)

## Dane

| Źródło | Co daje | Zakres w obszarze demo |
|---|---|---|
| OpenStreetMap (Overpass) | chodniki, schody, nawierzchnia, krawężniki, miejsca, ławki, przewijaki | 7 515 odcinków, 9 108 miejsc, 1 393 ławki |
| NMT GUGiK 1 m | nachylenie odcinków | 5 308 odcinków |
| Deklaracje dostępności (BIP) | windy, toalety, wejścia w instytucjach | 32 instytucje |
| Zgłoszenia użytkowników | bariery chwilowe | na bieżąco |
| Dane przykładowe | parkingi OzN, wydarzenia | oznaczone w aplikacji |

Obszar demo: Stare Miasto, Wawel, Kazimierz. Snapshot danych jest w repo, więc aplikacja działa
bez zewnętrznych API (`make seed`). Szczegóły: [`docs/data-sources.md`](docs/data-sources.md).

**Czego brakuje w otwartych danych Krakowa:**

- GTFS komunikacji miejskiej: pole `wheelchair_boarding` na przystankach jest puste.
- Infrastruktura piesza (MSIP): brak warstwy krawężników i stanu nawierzchni.
- Obiekty publiczne: deklaracje dostępności są rozproszone po BIP-ach bez API, więc piszemy własny
  scraping, geokodowanie adresów i dopasowanie do obiektów OSM.

Dlatego łączymy OSM (sieć piesza), NMT GUGiK 1 m (spadki odcinków), BIP (obiekty) i zgłoszenia mieszkańców
(bariery chwilowe) w jeden graf gotowy do wyznaczania tras.

![Mapa miejsc, barier i zgłoszeń w aplikacji](docs/img/mapa-miejsca.jpg)

## Wyniki

- Trasa Rynek → Wawel dla wózka: o 12 minut dłuższa (32 zamiast 20 min), ale **bez schodów**,
  z **542 m mniej bruku** i wynikiem dostępności **70/100 zamiast 36/100**.
- Dane sprzeczne pokazujemy wprost: Bazylika Mariacka – OSM „dostępne”, dane ręczne „częściowo”,
  status „źródła się nie zgadzają”.
- Brak danych nigdy nie jest „dostępne”: odcinek bez informacji o nawierzchni dostaje niższą
  pewność i ostrzeżenie.
- Awaria źródła (np. Overpass) nie wyłącza aplikacji – działa na ostatnim snapshocie.
- Dostępność samej aplikacji (WCAG 2.2 AA): axe bez błędów w 14 widokach, tryb jasny i ciemny;
  Lighthouse Accessibility 100/100.
  
## Pokaz aplikacji (wideo)

**Wyznaczanie trasy Rynek → Wawel**



https://github.com/user-attachments/assets/496947ff-3c2a-486c-9f96-ddff8d3139d4



**Miejsca i zgłoszenia barier**



https://github.com/user-attachments/assets/9b028f8a-8ee3-4c45-9890-d38b64bed935



**Graf sieci pieszej z krawężnikami, nawierzchnią i spadkami**



https://github.com/user-attachments/assets/4657ee2a-4962-43ca-87be-cc983944caa0


## Uruchomienie

    docker compose up --build -d
    make seed

Aplikacja: http://localhost:5173 · API: http://localhost:8000/docs

Bez `make`: [`docs/development.md`](docs/development.md) · scenariusz demo (3 min):
[`docs/demo-scenario.md`](docs/demo-scenario.md) · hosting: [`docs/deploy-render.md`](docs/deploy-render.md)

## Architektura

Pozyskiwanie danych (providery, snapshot, normalizacja) jest oddzielone od prezentacji
(API FastAPI + frontend React/MapLibre). Nowe źródło danych = nowa klasa providera.
Nowe miasto = plik `cities/<miasto>.yaml` i `make seed-refresh`.
Szczegóły: [`docs/architecture.md`](docs/architecture.md).

**Stack:** Python, FastAPI, osmnx, networkx · PostgreSQL + PostGIS · React, TypeScript, MapLibre · Docker Compose

## Ograniczenia i dalsze pomysły

- Obszar demo: Stare Miasto, Wawel i Kazimierz.
- Parkingi OzN i wydarzenia to dane przykładowe.
- Moderacja zgłoszeń bez logowania (tylko przez API).
- Pomysły: paszport dostępności miejsca (drzwi, progi), prowadzenie do dostępnego wejścia,
  tryb „samochód + wózek” z parkingami OzN, komunikacja miejska (GTFS), kolejne miasta.

Model biznesowy: [`docs/business-model.md`](docs/business-model.md) · bezpieczeństwo i prywatność:
[`docs/security-privacy.md`](docs/security-privacy.md) · utrzymanie danych:
[`docs/data-operations.md`](docs/data-operations.md)



Michał ([@micchask](https://github.com/micchask)) ·
Antoni ([@Bleklajtnik](https://github.com/Bleklajtnik)) ·
Paweł ([@PawelK123](https://github.com/PawelK123)) ·
Gustaw ([@gustawito](https://github.com/gustawito)) ·
Miłosz ([@mwiktorowicz](https://github.com/mwiktorowicz))

## Praca na hackathonie i AI

Kod powstał w trakcie HackYeah (pierwszy commit 3.10.2026, 12:09). Przy kodzie i dokumentacji
korzystaliśmy z asystenta AI (Claude Code); każda zmiana przechodziła review w pull requestach.

## Licencje danych

OpenStreetMap (ODbL, wymagana atrybucja), NMT GUGiK, deklaracje dostępności (informacja publiczna).
Podkłady mapy: OSM, Esri World Imagery, CARTO – na warunkach dostawców. Geokoder: Photon (komoot).

---

### In English

BezPrzeszkód ("no obstacles") plans walking routes in Kraków for wheelchair users and parents with
strollers. Map apps return the shortest path; we score every sidewalk segment by stairs, kerb height,
slope (from a 1 m elevation model) and surface. Main Square → Wawel: the shortest route has 2 stairways
and 764 m of cobblestones, ours is 1.70 km with no stairs and 222 m of cobblestones.
The step-free route takes 12 minutes longer and raises the route accessibility score from 36 to 70/100.
Built at HackYeah 2026. 3rd place in section V at the 67th AGH Barbórka Student Research Conference (Dec 2026).
and a talk in the student paper contest at the 11th Uni-Business Forum "Geodesy – Entrepreneurs – Students" (AGH, Dec 2026)
