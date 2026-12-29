# VodičákPro

Moderná slovenská webová aplikácia na prípravu na vodičský preukaz a sprievodca pre budúcich aj čerstvých vodičov.

## Hlavné sekcie
- **Domov:** prehľad pripravenosti, rýchly štart, Otázka dňa.
- **Akadémia:** atlas dopravných značiek, 3D kartičky, kontrolky na palubnej doske, interaktívne križovatky a checklist pred jazdou.
- **Garáž:** prehľad reálnych áut pre začiatočníkov, zaujímavosti z premávky a praktické kalkulačky (brzdná dráha, orientačná cena vodičáku).
- **Testy:** simulátor elektronickej skúšky podľa pravidiel MV SR (40 otázok, 30 min / 45 min, max 100 bodov) pripravený na externú databázu `data/questions.json`.
- **Pre vodiča:** odporúčaná výbava do prvého auta, poistenie a PDF príručky.
- **PRO:** rozšírené funkcie, detailné štatistiky a režim bez reklám.

## Štruktúra projektu
- `css/` – dizajnové tokeny, rozloženie, animácie a komponenty
- `js/` – jadro aplikácie, ukladanie stavu a samostatné moduly v `js/modules/`
- `data/` – oddelené dátové súbory (JSON) pre jednoduché dopĺňanie obsahu
- `assets/` – lokálne fotografie (WebP/JPG)

## Nasadenie
Projekt je navrhnutý ako statická aplikácia pre GitHub Pages (`rojtymartin-art/vodicakpro`).
