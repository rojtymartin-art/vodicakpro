# VodičákPro

Moderná slovenská webová aplikácia (PWA) na prípravu na vodičský preukaz a sprievodca pre budúcich aj čerstvých vodičov.

## Hlavné sekcie
- **Domov:** prehľad pripravenosti, vizuálny pás áut, Otázka dňa (+25 XP), ukážky z Garáže a zaujímavostí, Bento prehľad modulov.
- **Akadémia:**
  - Atlas **24 dopravných značiek** (vyhľadávanie, 3D kartičky, rýchly kvíz)
  - Digitálny **kokpit so 14 svietiacimi kontrolkami** a rýchlym kvízom
  - **8 interaktívnych animovaných križovatiek** (vrátane kruhového objazdu, električky, semaforov a chodca – krok za krokom aj režim *Otestuj sa*)
  - Hierarchia prednosti, ilustrácie pokynov policajta a semafory pre električky
  - **Rýchlostné limity & orientačné pokuty (SR)**
  - **Trenažér reakčného času** (v ms + prepočet prejdenej dráhy pri 50/90/130 km/h)
  - **Prvá pomoc & nehoda** (tiesňové čísla, škodová udalosť vs. dopravná nehoda, 5 krokov)
  - 12-bodový checklist pred praktickou jazdou
- **Garáž:**
  - **12 reálnych áut** s detailnými parametrami, obľúbenými a **porovnávačom 2 modelov vedľa seba**
  - 8 zaujímavostí z premávky
  - **4 kalkulačky:** mesačné náklady na auto, cena cesty (rozdelenie na osoby), brzdná dráha, cena vodičáku sk. B
  - **Slovník 18 automobilových skratiek** (ABS, ESP, DSG, VIN…)
  - **Sezónna údržba** (jar, leto, jeseň, zima)
- **Testy:** simulátor elektronickej skúšky podľa pravidiel MV SR (40 otázok, 30 min / 45 min v Dyslexia móde, 1–4 body, hranica 90/100 bodov), filter podľa okruhov, rozpis bodov podľa kategórií a generátor PNG karty do Stories (1080×1920).
- **Pre vodiča:** odporúčaná výbava do prvého auta, poistenie/VIN odkazy a digitálne PDF príručky.
- **PRO:** cenník, porovnanie výhod, FAQ a aktivácia členstva.
- **Profil:** skóre pripravenosti, XP, vodičský rank, denná séria, **8 odznakov (achievements)**, graf úspešnosti podľa okruhov, história testov a **export/import zálohy pokroku (JSON)**.
- **Offline PWA & SEO:** `manifest.json`, `sw.js` (offline chod), PNG ikony, `robots.txt`, `sitemap.xml` a Open Graph náhľad (`assets/og-cover.png`).

## Ako doplniť vlastné otázky
V súbore `data/questions.json` sú 4 ilustračné otázky (1–4 body). Doplň tam vlastnú databázu v rovnakom formáte.

## Pripojenie formulárov (voliteľné)
V `js/config.js` môžeš doplniť URL z Formspree (alebo inej služby) do `links.newsletterEndpoint` a `links.bugReportEndpoint`. Ak zostanú prázdne, dáta sa ukladajú lokálne v prehliadači.

## Testovanie PRO režimu
V sekcii **PRO** použi kód `PRO2026`. Pred napojením platobnej brány nastav `demoPromoCode` v `js/config.js` na `null`.

## Poznámka
VodičákPro je nezávislá vzdelávacia platforma a nie je oficiálnou aplikáciou Ministerstva vnútra SR.
