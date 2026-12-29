# Tavola Mobile

<div align="center">

**The phone app for Tavola, for the waiters and the guests of a restaurant or bar.**

[![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?style=flat&logo=react&logoColor=black)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-SDK_58-000020?style=flat&logo=expo&logoColor=white)](https://expo.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![NativeWind](https://img.shields.io/badge/NativeWind-4-06B6D4?style=flat&logo=tailwindcss&logoColor=white)](https://www.nativewind.dev/)
[![Bun](https://img.shields.io/badge/Bun-1.4-000000?style=flat&logo=bun&logoColor=white)](https://bun.sh/)
[![License](https://img.shields.io/badge/License-Proprietary-red?style=flat)](<>)

</div>

---

## Overview

One app, two ways in:

- **Waiters** sign in with their Tavola account. They take orders, are told what to
  deliver, answer table calls and see their shifts.
- **The kitchen and the bar** see what to prepare, and mark it started and done.
- **Guests** scan the QR code on their table. They read the menu, order, follow their
  food and call a waiter, without an account.

The app talks to the [Tavola backend API](https://github.com/Elissa-DI/tavola). Setting up
the venue happens in the [web app](https://github.com/Elissa-DI/tavola-web).

---

## Table of Contents

- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Tech Stack](#tech-stack)
- [Key Features](#key-features)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Push Notifications](#push-notifications)
- [Authentication](#authentication)
- [Development Workflow](#development-workflow)
- [Roadmap](#roadmap)

---

## Architecture

The code is organised **by feature**, with the same layers as the web app:

```
Route  →  Screen  →  Hook (React Query)  →  Service (axios)  →  Tavola API
```

- A **route** is one line that points to a screen.
- Only a **service** calls the API, through one of two axios instances: `publicAPI` for
  guests and sign-in, `authorizedAPI` for staff.
- What the server knows lives in React Query. What the phone must remember, such as the
  session and the cart, lives in small Zustand stores.

---

## Project Structure

```
src/
├── app/            # Routes only (Expo Router)
│   ├── (auth)/     # Sign-in, two-factor code, forgotten password
│   ├── (staff)/    # The waiter portal and its tabs
│   ├── (guest)/    # The guest portal and its tabs
│   ├── v/ track/   # Links from table QR codes and order tracking
│   └── scan.tsx    # Camera and typed table code
├── components/
│   ├── ui/         # Button, Input, Text, Sheet, Badge
│   ├── common/     # Confirm dialog, toasts, empty and error states
│   ├── layout/     # Screen, header, tab bar
│   └── motion/     # Press and entrance animations
├── config/         # Environment and the axios instances
├── features/       # auth, bills, calls, guest, notifications, onboarding,
│                   # orders, profile, shifts, tables
├── hooks/ lib/     # Shared hooks and helpers
├── store/          # Session, app mode, theme
└── theme/          # Colours, the same as on the web
```

A feature holds its own `api`, `hooks`, `interfaces`, `schemas`, `components` and `screens`,
and shares only what its `index.ts` exports.

---

## Tech Stack

| Technology                | Purpose                              |
| ------------------------- | ------------------------------------ |
| **React Native + Expo**   | iOS and Android from one codebase    |
| **Expo Router**           | File-based navigation and links      |
| **NativeWind**            | Styling with Tailwind classes only   |
| **React Query**           | Server data, caching, refreshing     |
| **Zustand**               | Session, cart and preferences        |
| **axios**                 | HTTP, with automatic session refresh |
| **React Hook Form + Zod** | Forms and validation                 |
| **Reanimated**            | Animations                           |
| **Expo Notifications**    | Push notifications                   |
| **Bun**                   | Packages and scripts                 |

---

## Key Features

### First opening

- A welcome animation, then three short pages that show only once
- A start screen: "I am a guest" or "I work here"

### Waiters

- **Home**: the shift switch, what to deliver now, and tables that call
- **New order**: menu, options, notes and table, kept if the app closes
- **Orders** and **Tables** with live states
- **To prepare**: the tickets of the kitchen or the bar, one press per step
- **Bills**: create one and take a payment, for people who may
- **Shifts**: the coming weeks and past attendance
- **Notifications**: a bell on every main screen, with its own sound for each kind of news

### Guests

- Scan a table's code or type it
- Menu with diet filters, dish options and notes
- Follow an order from the kitchen to the table
- Call a waiter, and order the same again

### Everywhere

- Light and dark theme, skeletons while loading, pull to refresh
- Confirmation before anything that cannot be undone

---

## Getting Started

### Prerequisites

- **Bun** 1.4 or later
- A running **Tavola backend**
- An Android phone or emulator (Android Studio), or a Mac with Xcode for iOS

### Installation

```bash
git clone https://github.com/Elissa-DI/tavola-mobile.git
cd tavola-mobile

bun install
cp .env.example .env     # then set the address of your API

bun run android          # or: bun run ios
```

The first run builds the app and installs it. After that, `bun start` is enough. Expo Go
cannot run it, because push notifications need a real build.

`bun run web` opens a browser preview. It is handy for layout work, but has no push
notifications.

---

## Environment Variables

Copy [`.env.example`](.env.example) to `.env` and change the values. Each one is explained
there. Restart the app after a change.

---

## Push Notifications

The app works without this setup, but then alerts only arrive while it is open.

1. Run `bunx eas-cli init` and put the project id it prints in `.env`.
2. **Android**: create a Firebase project with the app `com.tavola.app`, save its
   `google-services.json` in this folder, and upload the service account key with
   `bunx eas-cli credentials`.
3. **iOS**: needs a paid Apple Developer account. `bunx eas-cli build` creates the key.
4. Set `PUSH_ENABLED=true` on the backend.
5. Build the app again and try it on a real phone.

Details: `docs/PUSH.md` in the backend.

---

## Authentication

- Staff sign in with a venue code, email and password, and a two-factor code when it is on.
- Tokens are kept in the phone's keychain. An expired one is renewed in the background.
- A first sign-in with a temporary password asks for a new one.
- Guests need no account. A private link gives access to one order.

---

## Development Workflow

```bash
bun run check      # types and lint, run it before every commit
bun run format     # Prettier
```

`patches/` holds a fix for NativeWind that `bun install` applies by itself.

The rules for folders, styling and components are in [CONTRIBUTING.md](CONTRIBUTING.md).

---

## Roadmap

- [ ] Paying from the phone
- [ ] A station board laid out for tablets
- [ ] Kinyarwanda and French

---

## License

Proprietary. All rights reserved.
