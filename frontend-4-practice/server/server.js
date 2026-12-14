import { today, slots } from "./database.js";
export default function vitePluginFakeServer() {
  return {
    name: "fake-server",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url === "/api/booking/today") {
          setTimeout(() => res.end(JSON.stringify(today)), 500);
        } else if (req.url.startsWith("/api/slots")) {
          const url = new URL(req.url, "http://localhost");
          const d = url.searchParams.get("day");
          const m = url.searchParams.get("month");
          const y = url.searchParams.get("year");
          const key = `${y}-${String(Number(m)+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
          setTimeout(() => res.end(JSON.stringify({ date: key, slots: slots[key] || [] })), 500);
        } else { next(); }
      });
    }
  };
}
