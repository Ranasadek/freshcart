# FreshCart (Route E-Commerce API)
Requires Node 18+.

    npm install
    cp .env.example .env
    npm run dev       # development
    npm run build     # production build in dist/
    npm run preview

Routing uses hash URLs, so dist/ works on any static host. Card payment returns to #/allorders.

## Limits
- Search filters titles in the browser over up to 200 API results.
- No admin features. Reviews can be added, not edited or deleted here.
- Saved addresses can be added and deleted (no edit).
