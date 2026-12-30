# Admin Dashboard

A one-page admin panel in React: sales, revenue and customer cards, charts, recent orders, activity and news, in light and dark. The data is made up and comes from a mock API.

**Try it:** https://admin-dash-board-alex.vercel.app/

To run it on your machine, with Node installed:

```bash
npm ci
npm run dev
```

The panel opens on `http://localhost:3000` and the mock API runs on `http://localhost:4000`. Change the data in `api/info.json`.

- Charts: ApexCharts and ECharts.
- Mock API: json-server.
- Only the dashboard screen exists. The other entries in the side menu are placeholders.
- There are no tests of its own yet; the one in `src` is the Create React App template.
