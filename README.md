# Participant Frontend

Participant facing app for the survey platform. It runs the screener flow that a respondent sees after landing from a vendor link.

## Tech stack

- React 19, TypeScript, Vite 6
- Tailwind CSS 4
- React Router 7
- TanStack React Query 5
- Axios

## Getting started

```bash
npm install
npm run dev
```

The dev server runs on http://localhost:5173 and uses `.env.dev`.

## Scripts

| Command                | What it does                       |
| ---------------------- | ---------------------------------- |
| `npm run dev`          | Start the dev server (mode `dev`)  |
| `npm run build`        | Type check and build (mode `prod`) |
| `npm run build:dev`    | Type check and build (mode `dev`)  |
| `npm run preview`      | Preview the production build       |
| `npm run lint`         | Run ESLint                         |
| `npm run format`       | Format with Prettier               |
| `npm run format:check` | Check formatting                   |

## Environment variables

Copy `.env.example` to `.env.dev` or `.env.prod` and fill the values.

| Variable                    | Purpose                                                    |
| --------------------------- | ---------------------------------------------------------- |
| `SURVEY_ADMIN_BACKEND_URL`  | Main backend API base URL                                  |
| `PARTICIPANT_BACKEND_URL`   | Participant backend API base URL                           |
| `SURVEY_ADMIN_FRONTEND_URL` | Base URL of the client survey page                         |
| `VITE_TURNSTILE_ENABLED`    | Whether to show Turnstile (`true` by default)              |
| `VITE_TURNSTILE_SITE_KEY`   | Public Cloudflare Turnstile site key for participant entry |

Set `VITE_TURNSTILE_ENABLED` and `VITE_TURNSTILE_SITE_KEY` in each frontend deployment environment. The flag controls widget display only and is compiled into the frontend build, so it avoids a settings API request and requires a frontend rebuild to change. Keep it synchronized with the backend's `TURNSTILE_ENABLED`; the backend remains authoritative and rejects transaction creation without a valid token when enabled. When shown, the widget submits its single-use token as `turnstileToken` with action `participant_transaction_create`; the participant API independently verifies it using its server-only `TURNSTILE_SECRET_KEY` and the configured `TURNSTILE_EXPECTED_HOSTNAME`. Never configure the secret key in this frontend.

## Routes

| Path             | Screen                                         |
| ---------------- | ---------------------------------------------- |
| `/`              | Redirects to `/start`                          |
| `/start/*`       | Screener flow (`ClientSurveyScreeners` module) |
| `/result`        | Result screen                                  |
| `/client-survey` | Client survey simulator, for testing           |

## Project structure

```
src/
├── module/ClientSurveyScreeners/   Screener flow (api, hooks, context, pages, services)
├── components/
│   ├── common/                     Card, Stepper, QuestionRenderer, PageMeta
│   ├── form/                       Inputs
│   ├── participant/                Result, Complete, Terminate, QuotaFull, SecurityFail
│   └── ui/                         Button, Badge
├── config/                         Axios clients and http helper
├── constants/                      Survey constants
├── context/                        Theme context
├── hooks/                          Shared hooks
├── icons/                          SVG icons
├── pages/                          ClientSurveySimulator
└── utils/                          Helpers
```

## Notes

- There is no login in this app. All routes are public but need proper path vars.
- The screener flow is read from query params on `/start`.
