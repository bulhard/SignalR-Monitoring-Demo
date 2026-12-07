# CSSR Monitoring Web

A React and MUI dashboard for the sensor monitoring report exposed by `GET /api/Monitoring` in `CSSRMonitoring.Server`.

## Development

Run the CSSRMonitoring.Server project with its HTTPS profile (default URL `https://localhost:7050`), then start this app:

```sh
npm install
npm run dev
```

The Vite development server proxies `/api` requests to the local server. To use a different server address, set `VITE_API_PROXY_TARGET` before starting Vite. The dashboard refreshes automatically every 30 seconds and also supports manual refresh and client-side filtering.

## Build and lint

```sh
npm run build
npm run lint
```
