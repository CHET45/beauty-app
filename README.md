# Beauty App

Expo (React Native) client for the beauty‑salon booking app. Pairs with the
[`beauty-crud`](../beauty-crud) Laravel API.

## Requirements

- Node 18+
- The `beauty-crud` API running and reachable

## Setup

```bash
npm install
```

Set the API URL in `.env` (defaults to `http://localhost/api`):

```
EXPO_PUBLIC_API_URL=http://localhost:8000/api
```

Then start the app:

```bash
npm start        # Expo dev server
npm run web      # run in the browser
npm run android  # Android emulator / device
npm run ios      # iOS simulator
```

## Structure

```
src/
  app/                 # expo-router screens (file-based routing)
    index.tsx            # service catalog (home)
    book.tsx             # booking flow: date, time, contact form
    booking-confirmed.tsx
    my-bookings.tsx      # look up bookings by phone
    admin/
      _layout.tsx        # auth guard — blocks admin screens until logged in
      login.tsx
      index.tsx          # dashboard
      services.tsx       # manage catalog
      appointments.tsx   # manage bookings
  api/                 # API layer (client + services + appointments + auth)
  components/          # shared UI (ui, ScreenHeader, StateView, cards, modals…)
  lib/                 # auth storage/context, formatting, status metadata
  theme.ts             # color palette
  types/               # shared TypeScript types
```

The whole app shares one dark/gold visual system defined in `theme.ts` and
`components/ui.tsx`.

## Checks

```bash
npm run lint
npx tsc --noEmit
```
