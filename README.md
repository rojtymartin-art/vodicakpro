# VodičákPro

Moderná slovenská webová aplikácia na prípravu na vodičský preukaz a sprievodca pre budúcich aj čerstvých vodičov.

## Hlavné sekcie
- **Domov:** prehľad pripravenosti, vizuálny pás áut, denná situácia a Bento prehľad modulov.
- **Akadémia:** atlas 16 dopravných značiek (3D kartičky, rýchly kvíz), digitálny kokpit so 14 svietiacimi kontrolkami a kvízom, 6 interaktívnych animovaných križovatiek (vrátane električky a semaforov) (krok za krokom aj režim Otestuj sa), ilustrácie pokynov policajta, semafory pre električky, modul prvej pomoci a nehody, checklist pred praktickou jazdou.
- **Garáž:** 8 reálnych áut s obľúbenými a porovnávačom 2 modelov vedľa seba, 8 zaujímavostí z premávky a 3 kalkulačky (mesačné náklady na auto, brzdná dráha a orientačná cena vodičáku sk. B).
- **Testy:** simulátor elektronickej skúšky podľa pravidiel MV SR (40 otázok, 30 min / 45 min v Dyslexia móde, 1–4 body, hranica 90/100 bodov) s generátorom karty do Stories (PNG 1080×1920).
- **Pre vodiča:** odporúčaná výbava do prvého auta, poistenie/VIN odkazy a digitálne PDF príručky.
- **PRO:** cenník, porovnanie výhod, FAQ a aktivácia členstva.
- **Profil:** skóre pripravenosti, XP, vodičský rank, denná séria (streak), história testov a nastavenia.

## Ako doplniť vlastné otázky
V súbore `data/questions.json` sú 4 ilustračné otázky pre bodové hodnoty 1 až 4. Doplň tam vlastnú databázu v rovnakom formáte (po pridaní 40+ otázok sa odomkne plný rozsah skúšky nanečisto).

## Lokálne testovanie
Keďže aplikácia používa ES moduly (`type="module"`) a `fetch()` na načítanie JSON súborov, neotváraj `index.html` priamo cez `file://`. Použi **GitHub Pages**, rozšírenie **Live Server** vo VS Code alebo príkaz `npx serve .`.

## Testovanie PRO režimu
V sekcii **PRO** použi kód `PRO2026`. Pred napojením platobnej brány nastav `demoPromoCode` v `js/config.js` na `null`.

## Poznámka
VodičákPro je nezávislá vzdelávacia platforma a nie je oficiálnou aplikáciou Ministerstva vnútra SR.
