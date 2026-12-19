# MotoExpert
Nowa aplikacja rozwijana niezależnie od stabilnego demo. Frontend: React + TypeScript + Vite. Backend i uwierzytelnianie: Supabase.

## Uruchomienie
1. Node.js 20+.
2. Skopiuj .env.example do .env.local i uzupełnij dane Supabase.
3. Uruchom supabase/migrations/0001_initial_schema.sql w Supabase SQL Editor.
4. npm install
5. npm run dev
6. npm run build

Nie umieszczaj klucza service_role w aplikacji frontendowej. Używaj wyłącznie klucza publishable/anon z politykami RLS.

## Aktualny fundament
Panel, nawigacja, przykładowa baza kodów OBD2, formularz garażu oraz logowanie i CRUD pojazdów po skonfigurowaniu Supabase. Historia serwisowa, katalog rozszerzony, dokumentacja techniczna i integracja OBD2 wymagają kolejnych etapów.

## Status
To gałąź rozwojowa, nie gotowe wdrożenie produkcyjne. Nie zawiera skonfigurowanego projektu Supabase, sekretów, certyfikowanych danych naprawczych ani komunikacji z adapterem OBD2. Stabilna aplikacja demo na main pozostaje bez zmian.