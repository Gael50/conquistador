// vite.config.ts
import { defineConfig } from "file:///C:/PROJET/Conquistador_Beta/workspace/app/frontend/node_modules/vite/dist/node/index.js";
import react from "file:///C:/PROJET/Conquistador_Beta/workspace/app/frontend/node_modules/@vitejs/plugin-react-swc/index.js";
import path4 from "path";
import fs3 from "fs";
import { viteSourceLocator } from "file:///C:/PROJET/Conquistador_Beta/workspace/app/frontend/node_modules/@metagptx/vite-plugin-source-locator/dist/index.mjs";
import { atoms } from "file:///C:/PROJET/Conquistador_Beta/workspace/app/frontend/node_modules/@metagptx/web-sdk/dist/plugins.js";
import { vitePrerenderPlugin } from "file:///C:/PROJET/Conquistador_Beta/workspace/app/frontend/node_modules/vite-prerender-plugin/src/index.js";
import Sitemap from "file:///C:/PROJET/Conquistador_Beta/workspace/app/frontend/node_modules/vite-plugin-sitemap/dist/index.js";

// prerender/blog-routes.js
import path2 from "node:path";

// prerender/utils.js
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
var __vite_injected_original_import_meta_url = "file:///C:/PROJET/Conquistador_Beta/workspace/app/frontend/prerender/utils.js";
var currentFile = fileURLToPath(__vite_injected_original_import_meta_url);
var __dirname2 = path.dirname(currentFile);
var projectRoot = path.resolve(__dirname2, "..");
var seoContentDir = path.resolve(projectRoot, "seo", "content");
function normalizeRouteFromMarkdown(relativePath) {
  const normalized = relativePath.replace(/\\/g, "/").replace(/\/index\.md$/, "").replace(/\.md$/, "");
  return normalized ? `/blog/${normalized}/` : "/blog/";
}
function collectMarkdownFiles(dir, bucket = []) {
  if (!fs.existsSync(dir)) {
    return bucket;
  }
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) {
      continue;
    }
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectMarkdownFiles(fullPath, bucket);
      continue;
    }
    if (entry.isFile() && entry.name.endsWith(".md")) {
      bucket.push(fullPath);
    }
  }
  return bucket;
}

// prerender/blog-routes.js
function getBlogRoutes() {
  const routes = /* @__PURE__ */ new Set(["/blog/"]);
  for (const filePath of collectMarkdownFiles(seoContentDir)) {
    const relativePath = path2.relative(seoContentDir, filePath);
    routes.add(normalizeRouteFromMarkdown(relativePath));
  }
  return Array.from(routes).sort();
}

// prerender/blog-sitemap.js
import fs2 from "node:fs";
import path3 from "node:path";
function collectMarkdownLastmod(dir) {
  const bucket = {};
  for (const fullPath of collectMarkdownFiles(dir)) {
    const relativePath = path3.relative(seoContentDir, fullPath);
    const route = normalizeRouteFromMarkdown(relativePath);
    bucket[route] = fs2.statSync(fullPath).mtime;
  }
  return bucket;
}
function getLatestContentMtime(lastmodMap) {
  const dates = Object.values(lastmodMap).filter((value) => value instanceof Date);
  if (dates.length === 0) {
    return void 0;
  }
  return new Date(Math.max(...dates.map((date) => date.getTime())));
}
function getSitemapLastmod() {
  const contentLastmod = collectMarkdownLastmod(seoContentDir);
  const latestContentMtime = getLatestContentMtime(contentLastmod);
  return {
    ...latestContentMtime ? { "/blog/": latestContentMtime } : {},
    ...contentLastmod
  };
}

// vite.config.ts
var __vite_injected_original_dirname = "C:\\PROJET\\Conquistador_Beta\\workspace\\app\\frontend";
function layoutSaverPlugin() {
  return {
    name: "layout-saver",
    configureServer(server) {
      server.middlewares.use("/api/save-layout", (req, res) => {
        if (req.method === "POST") {
          let body = "";
          req.on("data", (chunk) => {
            body += chunk;
          });
          req.on("end", () => {
            try {
              const data = JSON.parse(body);
              const themeId = data.themeId;
              const layout = data.layout;
              const dirPath = path4.resolve(__vite_injected_original_dirname, "public/themes", themeId);
              if (!fs3.existsSync(dirPath)) {
                fs3.mkdirSync(dirPath, { recursive: true });
              }
              fs3.writeFileSync(path4.join(dirPath, "layout.json"), JSON.stringify(layout, null, 2));
              res.statusCode = 200;
              res.end(JSON.stringify({ success: true }));
            } catch (err) {
              res.statusCode = 500;
              res.end(JSON.stringify({ error: err.message }));
            }
          });
        }
      });
    }
  };
}
function escapeHtmlAttr(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
process.env.VITE_APP_TITLE ??= process.env.OVERVIEW_TITLE ?? "shadcnui";
process.env.VITE_APP_DESCRIPTION ??= process.env.OVERVIEW_DESCRIPTION ?? "Atoms Generated Project";
process.env.VITE_APP_TITLE = escapeHtmlAttr(process.env.VITE_APP_TITLE);
process.env.VITE_APP_DESCRIPTION = escapeHtmlAttr(process.env.VITE_APP_DESCRIPTION);
process.env.VITE_APP_LOGO_URL ??= process.env.OVERVIEW_LOGO_URL ?? "https://public-frontend-cos.metadl.com/mgx/img/favicon_atoms.ico";
var vite_config_default = defineConfig(({ command }) => {
  const blogPrerenderRoutes = command === "build" ? getBlogRoutes() : [];
  return {
    plugins: [
      viteSourceLocator({
        prefix: "mgx"
        // Prefix used to identify source locations; do not change.
      }),
      layoutSaverPlugin(),
      react(),
      atoms(),
      Sitemap({
        hostname: "https://atoms.template.com",
        lastmod: getSitemapLastmod(),
        readable: true,
        generateRobotsTxt: true
      }),
      ...blogPrerenderRoutes.length > 0 ? vitePrerenderPlugin({
        renderTarget: "#root",
        prerenderScript: path4.resolve(__vite_injected_original_dirname, "prerender/blog.js"),
        additionalPrerenderRoutes: blogPrerenderRoutes
      }) : []
    ],
    resolve: {
      alias: {
        "@": path4.resolve(__vite_injected_original_dirname, "./src")
      }
    },
    server: {
      host: "0.0.0.0",
      // Listen on all network interfaces.
      port: parseInt(process.env.VITE_PORT || "3000"),
      watch: { usePolling: true, interval: 600 }
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            // Vendor chunks
            "react-vendor": ["react", "react-dom"],
            "router-vendor": ["react-router-dom"],
            "ui-vendor": [
              "@radix-ui/react-accordion",
              "@radix-ui/react-alert-dialog",
              "@radix-ui/react-aspect-ratio",
              "@radix-ui/react-avatar",
              "@radix-ui/react-checkbox",
              "@radix-ui/react-collapsible",
              "@radix-ui/react-context-menu",
              "@radix-ui/react-dialog",
              "@radix-ui/react-dropdown-menu",
              "@radix-ui/react-hover-card",
              "@radix-ui/react-label",
              "@radix-ui/react-menubar",
              "@radix-ui/react-navigation-menu",
              "@radix-ui/react-popover",
              "@radix-ui/react-progress",
              "@radix-ui/react-radio-group",
              "@radix-ui/react-scroll-area",
              "@radix-ui/react-select",
              "@radix-ui/react-separator",
              "@radix-ui/react-slider",
              "@radix-ui/react-slot",
              "@radix-ui/react-switch",
              "@radix-ui/react-tabs",
              "@radix-ui/react-toast",
              "@radix-ui/react-toggle",
              "@radix-ui/react-toggle-group",
              "@radix-ui/react-tooltip"
            ],
            "form-vendor": ["react-hook-form", "@hookform/resolvers", "zod"],
            "utils-vendor": [
              "axios",
              "clsx",
              "tailwind-merge",
              "class-variance-authority",
              "date-fns",
              "lucide-react"
            ],
            "query-vendor": ["@tanstack/react-query"]
          }
        }
      },
      chunkSizeWarningLimit: 1e3
    }
  };
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiLCAicHJlcmVuZGVyL2Jsb2ctcm91dGVzLmpzIiwgInByZXJlbmRlci91dGlscy5qcyIsICJwcmVyZW5kZXIvYmxvZy1zaXRlbWFwLmpzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiQzpcXFxcUFJPSkVUXFxcXENvbnF1aXN0YWRvcl9CZXRhXFxcXHdvcmtzcGFjZVxcXFxhcHBcXFxcZnJvbnRlbmRcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIkM6XFxcXFBST0pFVFxcXFxDb25xdWlzdGFkb3JfQmV0YVxcXFx3b3Jrc3BhY2VcXFxcYXBwXFxcXGZyb250ZW5kXFxcXHZpdGUuY29uZmlnLnRzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9DOi9QUk9KRVQvQ29ucXVpc3RhZG9yX0JldGEvd29ya3NwYWNlL2FwcC9mcm9udGVuZC92aXRlLmNvbmZpZy50c1wiO2ltcG9ydCB7IGRlZmluZUNvbmZpZyB9IGZyb20gJ3ZpdGUnO1xuaW1wb3J0IHJlYWN0IGZyb20gJ0B2aXRlanMvcGx1Z2luLXJlYWN0LXN3Yyc7XG5pbXBvcnQgcGF0aCBmcm9tICdwYXRoJztcbmltcG9ydCBmcyBmcm9tICdmcyc7XG5cbmZ1bmN0aW9uIGxheW91dFNhdmVyUGx1Z2luKCkge1xuICByZXR1cm4ge1xuICAgIG5hbWU6ICdsYXlvdXQtc2F2ZXInLFxuICAgIGNvbmZpZ3VyZVNlcnZlcihzZXJ2ZXI6IGFueSkge1xuICAgICAgc2VydmVyLm1pZGRsZXdhcmVzLnVzZSgnL2FwaS9zYXZlLWxheW91dCcsIChyZXE6IGFueSwgcmVzOiBhbnkpID0+IHtcbiAgICAgICAgaWYgKHJlcS5tZXRob2QgPT09ICdQT1NUJykge1xuICAgICAgICAgIGxldCBib2R5ID0gJyc7XG4gICAgICAgICAgcmVxLm9uKCdkYXRhJywgKGNodW5rOiBhbnkpID0+IHsgYm9keSArPSBjaHVuazsgfSk7XG4gICAgICAgICAgcmVxLm9uKCdlbmQnLCAoKSA9PiB7XG4gICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICBjb25zdCBkYXRhID0gSlNPTi5wYXJzZShib2R5KTtcbiAgICAgICAgICAgICAgY29uc3QgdGhlbWVJZCA9IGRhdGEudGhlbWVJZDtcbiAgICAgICAgICAgICAgY29uc3QgbGF5b3V0ID0gZGF0YS5sYXlvdXQ7XG4gICAgICAgICAgICAgIGNvbnN0IGRpclBhdGggPSBwYXRoLnJlc29sdmUoX19kaXJuYW1lLCAncHVibGljL3RoZW1lcycsIHRoZW1lSWQpO1xuICAgICAgICAgICAgICBpZiAoIWZzLmV4aXN0c1N5bmMoZGlyUGF0aCkpIHtcbiAgICAgICAgICAgICAgICBmcy5ta2RpclN5bmMoZGlyUGF0aCwgeyByZWN1cnNpdmU6IHRydWUgfSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgZnMud3JpdGVGaWxlU3luYyhwYXRoLmpvaW4oZGlyUGF0aCwgJ2xheW91dC5qc29uJyksIEpTT04uc3RyaW5naWZ5KGxheW91dCwgbnVsbCwgMikpO1xuICAgICAgICAgICAgICBcbiAgICAgICAgICAgICAgLy8gQWxzbyB1cGRhdGUgc3JjL2RhdGEvdGhlbWVzLnRzIGlmIHBvc3NpYmxlLCBvciBqdXN0IHB1YmxpYyBqc29uLlxuICAgICAgICAgICAgICByZXMuc3RhdHVzQ29kZSA9IDIwMDtcbiAgICAgICAgICAgICAgcmVzLmVuZChKU09OLnN0cmluZ2lmeSh7IHN1Y2Nlc3M6IHRydWUgfSkpO1xuICAgICAgICAgICAgfSBjYXRjaCAoZXJyOiBhbnkpIHtcbiAgICAgICAgICAgICAgcmVzLnN0YXR1c0NvZGUgPSA1MDA7XG4gICAgICAgICAgICAgIHJlcy5lbmQoSlNPTi5zdHJpbmdpZnkoeyBlcnJvcjogZXJyLm1lc3NhZ2UgfSkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9XG4gIH07XG59XG5pbXBvcnQgeyB2aXRlU291cmNlTG9jYXRvciB9IGZyb20gJ0BtZXRhZ3B0eC92aXRlLXBsdWdpbi1zb3VyY2UtbG9jYXRvcic7XG5pbXBvcnQgeyBhdG9tcyB9IGZyb20gJ0BtZXRhZ3B0eC93ZWItc2RrL3BsdWdpbnMnO1xuaW1wb3J0IHsgdml0ZVByZXJlbmRlclBsdWdpbiB9IGZyb20gJ3ZpdGUtcHJlcmVuZGVyLXBsdWdpbic7XG5pbXBvcnQgU2l0ZW1hcCBmcm9tICd2aXRlLXBsdWdpbi1zaXRlbWFwJztcbmltcG9ydCB7IGdldEJsb2dSb3V0ZXMgfSBmcm9tICcuL3ByZXJlbmRlci9ibG9nLXJvdXRlcy5qcyc7XG5pbXBvcnQgeyBnZXRTaXRlbWFwTGFzdG1vZCB9IGZyb20gJy4vcHJlcmVuZGVyL2Jsb2ctc2l0ZW1hcC5qcyc7XG5cbmZ1bmN0aW9uIGVzY2FwZUh0bWxBdHRyKHN0cjogc3RyaW5nKTogc3RyaW5nIHtcbiAgcmV0dXJuIHN0clxuICAgIC5yZXBsYWNlKC8mL2csICcmYW1wOycpXG4gICAgLnJlcGxhY2UoLzwvZywgJyZsdDsnKVxuICAgIC5yZXBsYWNlKC8+L2csICcmZ3Q7JylcbiAgICAucmVwbGFjZSgvXCIvZywgJyZxdW90OycpXG4gICAgLnJlcGxhY2UoLycvZywgJyYjMzk7Jyk7XG59XG5cbnByb2Nlc3MuZW52LlZJVEVfQVBQX1RJVExFID8/PSBwcm9jZXNzLmVudi5PVkVSVklFV19USVRMRSA/PyAnc2hhZGNudWknO1xucHJvY2Vzcy5lbnYuVklURV9BUFBfREVTQ1JJUFRJT04gPz89IHByb2Nlc3MuZW52Lk9WRVJWSUVXX0RFU0NSSVBUSU9OID8/ICdBdG9tcyBHZW5lcmF0ZWQgUHJvamVjdCc7XG5wcm9jZXNzLmVudi5WSVRFX0FQUF9USVRMRSA9IGVzY2FwZUh0bWxBdHRyKHByb2Nlc3MuZW52LlZJVEVfQVBQX1RJVExFKTtcbnByb2Nlc3MuZW52LlZJVEVfQVBQX0RFU0NSSVBUSU9OID0gZXNjYXBlSHRtbEF0dHIocHJvY2Vzcy5lbnYuVklURV9BUFBfREVTQ1JJUFRJT04pO1xucHJvY2Vzcy5lbnYuVklURV9BUFBfTE9HT19VUkwgPz89IHByb2Nlc3MuZW52Lk9WRVJWSUVXX0xPR09fVVJMID8/ICdodHRwczovL3B1YmxpYy1mcm9udGVuZC1jb3MubWV0YWRsLmNvbS9tZ3gvaW1nL2Zhdmljb25fYXRvbXMuaWNvJztcblxuLy8gaHR0cHM6Ly92aXRlanMuZGV2L2NvbmZpZy9cbmV4cG9ydCBkZWZhdWx0IGRlZmluZUNvbmZpZygoeyBjb21tYW5kIH0pID0+IHtcbiAgY29uc3QgYmxvZ1ByZXJlbmRlclJvdXRlcyA9IGNvbW1hbmQgPT09ICdidWlsZCcgPyBnZXRCbG9nUm91dGVzKCkgOiBbXTtcblxuICByZXR1cm4ge1xuICAgIHBsdWdpbnM6IFtcbiAgICAgIHZpdGVTb3VyY2VMb2NhdG9yKHtcbiAgICAgICAgcHJlZml4OiAnbWd4JywgLy8gUHJlZml4IHVzZWQgdG8gaWRlbnRpZnkgc291cmNlIGxvY2F0aW9uczsgZG8gbm90IGNoYW5nZS5cbiAgICAgIH0pLFxuICAgICAgbGF5b3V0U2F2ZXJQbHVnaW4oKSxcbiAgICAgIHJlYWN0KCksXG4gICAgICBhdG9tcygpLFxuICAgICAgU2l0ZW1hcCh7XG4gICAgICAgIGhvc3RuYW1lOiAnaHR0cHM6Ly9hdG9tcy50ZW1wbGF0ZS5jb20nLFxuICAgICAgICBsYXN0bW9kOiBnZXRTaXRlbWFwTGFzdG1vZCgpLFxuICAgICAgICByZWFkYWJsZTogdHJ1ZSxcbiAgICAgICAgZ2VuZXJhdGVSb2JvdHNUeHQ6IHRydWUsXG4gICAgICB9KSxcbiAgICAgIC4uLihibG9nUHJlcmVuZGVyUm91dGVzLmxlbmd0aCA+IDBcbiAgICAgICAgPyB2aXRlUHJlcmVuZGVyUGx1Z2luKHtcbiAgICAgICAgICAgIHJlbmRlclRhcmdldDogJyNyb290JyxcbiAgICAgICAgICAgIHByZXJlbmRlclNjcmlwdDogcGF0aC5yZXNvbHZlKF9fZGlybmFtZSwgJ3ByZXJlbmRlci9ibG9nLmpzJyksXG4gICAgICAgICAgICBhZGRpdGlvbmFsUHJlcmVuZGVyUm91dGVzOiBibG9nUHJlcmVuZGVyUm91dGVzLFxuICAgICAgICAgIH0pXG4gICAgICAgIDogW10pLFxuICAgIF0sXG4gICAgcmVzb2x2ZToge1xuICAgICAgYWxpYXM6IHtcbiAgICAgICAgJ0AnOiBwYXRoLnJlc29sdmUoX19kaXJuYW1lLCAnLi9zcmMnKSxcbiAgICAgIH0sXG4gICAgfSxcbiAgICBzZXJ2ZXI6IHtcbiAgICAgIGhvc3Q6ICcwLjAuMC4wJywgLy8gTGlzdGVuIG9uIGFsbCBuZXR3b3JrIGludGVyZmFjZXMuXG4gICAgICBwb3J0OiBwYXJzZUludChwcm9jZXNzLmVudi5WSVRFX1BPUlQgfHwgJzMwMDAnKSxcbiAgICAgIHdhdGNoOiB7IHVzZVBvbGxpbmc6IHRydWUsIGludGVydmFsOiA2MDAgfSxcbiAgICB9LFxuICAgIGJ1aWxkOiB7XG4gICAgICByb2xsdXBPcHRpb25zOiB7XG4gICAgICAgIG91dHB1dDoge1xuICAgICAgICAgIG1hbnVhbENodW5rczoge1xuICAgICAgICAgICAgLy8gVmVuZG9yIGNodW5rc1xuICAgICAgICAgICAgJ3JlYWN0LXZlbmRvcic6IFsncmVhY3QnLCAncmVhY3QtZG9tJ10sXG4gICAgICAgICAgICAncm91dGVyLXZlbmRvcic6IFsncmVhY3Qtcm91dGVyLWRvbSddLFxuICAgICAgICAgICAgJ3VpLXZlbmRvcic6IFtcbiAgICAgICAgICAgICAgJ0ByYWRpeC11aS9yZWFjdC1hY2NvcmRpb24nLFxuICAgICAgICAgICAgICAnQHJhZGl4LXVpL3JlYWN0LWFsZXJ0LWRpYWxvZycsXG4gICAgICAgICAgICAgICdAcmFkaXgtdWkvcmVhY3QtYXNwZWN0LXJhdGlvJyxcbiAgICAgICAgICAgICAgJ0ByYWRpeC11aS9yZWFjdC1hdmF0YXInLFxuICAgICAgICAgICAgICAnQHJhZGl4LXVpL3JlYWN0LWNoZWNrYm94JyxcbiAgICAgICAgICAgICAgJ0ByYWRpeC11aS9yZWFjdC1jb2xsYXBzaWJsZScsXG4gICAgICAgICAgICAgICdAcmFkaXgtdWkvcmVhY3QtY29udGV4dC1tZW51JyxcbiAgICAgICAgICAgICAgJ0ByYWRpeC11aS9yZWFjdC1kaWFsb2cnLFxuICAgICAgICAgICAgICAnQHJhZGl4LXVpL3JlYWN0LWRyb3Bkb3duLW1lbnUnLFxuICAgICAgICAgICAgICAnQHJhZGl4LXVpL3JlYWN0LWhvdmVyLWNhcmQnLFxuICAgICAgICAgICAgICAnQHJhZGl4LXVpL3JlYWN0LWxhYmVsJyxcbiAgICAgICAgICAgICAgJ0ByYWRpeC11aS9yZWFjdC1tZW51YmFyJyxcbiAgICAgICAgICAgICAgJ0ByYWRpeC11aS9yZWFjdC1uYXZpZ2F0aW9uLW1lbnUnLFxuICAgICAgICAgICAgICAnQHJhZGl4LXVpL3JlYWN0LXBvcG92ZXInLFxuICAgICAgICAgICAgICAnQHJhZGl4LXVpL3JlYWN0LXByb2dyZXNzJyxcbiAgICAgICAgICAgICAgJ0ByYWRpeC11aS9yZWFjdC1yYWRpby1ncm91cCcsXG4gICAgICAgICAgICAgICdAcmFkaXgtdWkvcmVhY3Qtc2Nyb2xsLWFyZWEnLFxuICAgICAgICAgICAgICAnQHJhZGl4LXVpL3JlYWN0LXNlbGVjdCcsXG4gICAgICAgICAgICAgICdAcmFkaXgtdWkvcmVhY3Qtc2VwYXJhdG9yJyxcbiAgICAgICAgICAgICAgJ0ByYWRpeC11aS9yZWFjdC1zbGlkZXInLFxuICAgICAgICAgICAgICAnQHJhZGl4LXVpL3JlYWN0LXNsb3QnLFxuICAgICAgICAgICAgICAnQHJhZGl4LXVpL3JlYWN0LXN3aXRjaCcsXG4gICAgICAgICAgICAgICdAcmFkaXgtdWkvcmVhY3QtdGFicycsXG4gICAgICAgICAgICAgICdAcmFkaXgtdWkvcmVhY3QtdG9hc3QnLFxuICAgICAgICAgICAgICAnQHJhZGl4LXVpL3JlYWN0LXRvZ2dsZScsXG4gICAgICAgICAgICAgICdAcmFkaXgtdWkvcmVhY3QtdG9nZ2xlLWdyb3VwJyxcbiAgICAgICAgICAgICAgJ0ByYWRpeC11aS9yZWFjdC10b29sdGlwJyxcbiAgICAgICAgICAgIF0sXG4gICAgICAgICAgICAnZm9ybS12ZW5kb3InOiBbJ3JlYWN0LWhvb2stZm9ybScsICdAaG9va2Zvcm0vcmVzb2x2ZXJzJywgJ3pvZCddLFxuICAgICAgICAgICAgJ3V0aWxzLXZlbmRvcic6IFtcbiAgICAgICAgICAgICAgJ2F4aW9zJyxcbiAgICAgICAgICAgICAgJ2Nsc3gnLFxuICAgICAgICAgICAgICAndGFpbHdpbmQtbWVyZ2UnLFxuICAgICAgICAgICAgICAnY2xhc3MtdmFyaWFuY2UtYXV0aG9yaXR5JyxcbiAgICAgICAgICAgICAgJ2RhdGUtZm5zJyxcbiAgICAgICAgICAgICAgJ2x1Y2lkZS1yZWFjdCcsXG4gICAgICAgICAgICBdLFxuICAgICAgICAgICAgJ3F1ZXJ5LXZlbmRvcic6IFsnQHRhbnN0YWNrL3JlYWN0LXF1ZXJ5J10sXG4gICAgICAgICAgfSxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICBjaHVua1NpemVXYXJuaW5nTGltaXQ6IDEwMDAsXG4gICAgfSxcbiAgfTtcbn0pO1xuIiwgImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJDOlxcXFxQUk9KRVRcXFxcQ29ucXVpc3RhZG9yX0JldGFcXFxcd29ya3NwYWNlXFxcXGFwcFxcXFxmcm9udGVuZFxcXFxwcmVyZW5kZXJcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIkM6XFxcXFBST0pFVFxcXFxDb25xdWlzdGFkb3JfQmV0YVxcXFx3b3Jrc3BhY2VcXFxcYXBwXFxcXGZyb250ZW5kXFxcXHByZXJlbmRlclxcXFxibG9nLXJvdXRlcy5qc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vQzovUFJPSkVUL0NvbnF1aXN0YWRvcl9CZXRhL3dvcmtzcGFjZS9hcHAvZnJvbnRlbmQvcHJlcmVuZGVyL2Jsb2ctcm91dGVzLmpzXCI7aW1wb3J0IHBhdGggZnJvbSAnbm9kZTpwYXRoJztcbmltcG9ydCB7IHNlb0NvbnRlbnREaXIsIG5vcm1hbGl6ZVJvdXRlRnJvbU1hcmtkb3duLCBjb2xsZWN0TWFya2Rvd25GaWxlcyB9IGZyb20gJy4vdXRpbHMuanMnO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0QmxvZ1JvdXRlcygpIHtcbiAgY29uc3Qgcm91dGVzID0gbmV3IFNldChbJy9ibG9nLyddKTtcblxuICBmb3IgKGNvbnN0IGZpbGVQYXRoIG9mIGNvbGxlY3RNYXJrZG93bkZpbGVzKHNlb0NvbnRlbnREaXIpKSB7XG4gICAgY29uc3QgcmVsYXRpdmVQYXRoID0gcGF0aC5yZWxhdGl2ZShzZW9Db250ZW50RGlyLCBmaWxlUGF0aCk7XG4gICAgcm91dGVzLmFkZChub3JtYWxpemVSb3V0ZUZyb21NYXJrZG93bihyZWxhdGl2ZVBhdGgpKTtcbiAgfVxuXG4gIHJldHVybiBBcnJheS5mcm9tKHJvdXRlcykuc29ydCgpO1xufVxuIiwgImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJDOlxcXFxQUk9KRVRcXFxcQ29ucXVpc3RhZG9yX0JldGFcXFxcd29ya3NwYWNlXFxcXGFwcFxcXFxmcm9udGVuZFxcXFxwcmVyZW5kZXJcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIkM6XFxcXFBST0pFVFxcXFxDb25xdWlzdGFkb3JfQmV0YVxcXFx3b3Jrc3BhY2VcXFxcYXBwXFxcXGZyb250ZW5kXFxcXHByZXJlbmRlclxcXFx1dGlscy5qc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vQzovUFJPSkVUL0NvbnF1aXN0YWRvcl9CZXRhL3dvcmtzcGFjZS9hcHAvZnJvbnRlbmQvcHJlcmVuZGVyL3V0aWxzLmpzXCI7aW1wb3J0IGZzIGZyb20gJ25vZGU6ZnMnO1xuaW1wb3J0IHBhdGggZnJvbSAnbm9kZTpwYXRoJztcbmltcG9ydCB7IGZpbGVVUkxUb1BhdGggfSBmcm9tICdub2RlOnVybCc7XG5cbmNvbnN0IGN1cnJlbnRGaWxlID0gZmlsZVVSTFRvUGF0aChpbXBvcnQubWV0YS51cmwpO1xuY29uc3QgX19kaXJuYW1lID0gcGF0aC5kaXJuYW1lKGN1cnJlbnRGaWxlKTtcbmNvbnN0IHByb2plY3RSb290ID0gcGF0aC5yZXNvbHZlKF9fZGlybmFtZSwgJy4uJyk7XG5cbmV4cG9ydCBjb25zdCBzZW9Db250ZW50RGlyID0gcGF0aC5yZXNvbHZlKHByb2plY3RSb290LCAnc2VvJywgJ2NvbnRlbnQnKTtcblxuZXhwb3J0IGZ1bmN0aW9uIG5vcm1hbGl6ZVJvdXRlRnJvbU1hcmtkb3duKHJlbGF0aXZlUGF0aCkge1xuICBjb25zdCBub3JtYWxpemVkID0gcmVsYXRpdmVQYXRoXG4gICAgLnJlcGxhY2UoL1xcXFwvZywgJy8nKVxuICAgIC5yZXBsYWNlKC9cXC9pbmRleFxcLm1kJC8sICcnKVxuICAgIC5yZXBsYWNlKC9cXC5tZCQvLCAnJyk7XG5cbiAgcmV0dXJuIG5vcm1hbGl6ZWQgPyBgL2Jsb2cvJHtub3JtYWxpemVkfS9gIDogJy9ibG9nLyc7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb2xsZWN0TWFya2Rvd25GaWxlcyhkaXIsIGJ1Y2tldCA9IFtdKSB7XG4gIGlmICghZnMuZXhpc3RzU3luYyhkaXIpKSB7XG4gICAgcmV0dXJuIGJ1Y2tldDtcbiAgfVxuXG4gIGZvciAoY29uc3QgZW50cnkgb2YgZnMucmVhZGRpclN5bmMoZGlyLCB7IHdpdGhGaWxlVHlwZXM6IHRydWUgfSkpIHtcbiAgICBpZiAoZW50cnkubmFtZS5zdGFydHNXaXRoKCcuJykpIHtcbiAgICAgIGNvbnRpbnVlO1xuICAgIH1cblxuICAgIGNvbnN0IGZ1bGxQYXRoID0gcGF0aC5qb2luKGRpciwgZW50cnkubmFtZSk7XG4gICAgaWYgKGVudHJ5LmlzRGlyZWN0b3J5KCkpIHtcbiAgICAgIGNvbGxlY3RNYXJrZG93bkZpbGVzKGZ1bGxQYXRoLCBidWNrZXQpO1xuICAgICAgY29udGludWU7XG4gICAgfVxuXG4gICAgaWYgKGVudHJ5LmlzRmlsZSgpICYmIGVudHJ5Lm5hbWUuZW5kc1dpdGgoJy5tZCcpKSB7XG4gICAgICBidWNrZXQucHVzaChmdWxsUGF0aCk7XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIGJ1Y2tldDtcbn1cbiIsICJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiQzpcXFxcUFJPSkVUXFxcXENvbnF1aXN0YWRvcl9CZXRhXFxcXHdvcmtzcGFjZVxcXFxhcHBcXFxcZnJvbnRlbmRcXFxccHJlcmVuZGVyXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJDOlxcXFxQUk9KRVRcXFxcQ29ucXVpc3RhZG9yX0JldGFcXFxcd29ya3NwYWNlXFxcXGFwcFxcXFxmcm9udGVuZFxcXFxwcmVyZW5kZXJcXFxcYmxvZy1zaXRlbWFwLmpzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9DOi9QUk9KRVQvQ29ucXVpc3RhZG9yX0JldGEvd29ya3NwYWNlL2FwcC9mcm9udGVuZC9wcmVyZW5kZXIvYmxvZy1zaXRlbWFwLmpzXCI7aW1wb3J0IGZzIGZyb20gJ25vZGU6ZnMnO1xuaW1wb3J0IHBhdGggZnJvbSAnbm9kZTpwYXRoJztcbmltcG9ydCB7IHNlb0NvbnRlbnREaXIsIG5vcm1hbGl6ZVJvdXRlRnJvbU1hcmtkb3duLCBjb2xsZWN0TWFya2Rvd25GaWxlcyB9IGZyb20gJy4vdXRpbHMuanMnO1xuXG5mdW5jdGlvbiBjb2xsZWN0TWFya2Rvd25MYXN0bW9kKGRpcikge1xuICBjb25zdCBidWNrZXQgPSB7fTtcblxuICBmb3IgKGNvbnN0IGZ1bGxQYXRoIG9mIGNvbGxlY3RNYXJrZG93bkZpbGVzKGRpcikpIHtcbiAgICBjb25zdCByZWxhdGl2ZVBhdGggPSBwYXRoLnJlbGF0aXZlKHNlb0NvbnRlbnREaXIsIGZ1bGxQYXRoKTtcbiAgICBjb25zdCByb3V0ZSA9IG5vcm1hbGl6ZVJvdXRlRnJvbU1hcmtkb3duKHJlbGF0aXZlUGF0aCk7XG4gICAgYnVja2V0W3JvdXRlXSA9IGZzLnN0YXRTeW5jKGZ1bGxQYXRoKS5tdGltZTtcbiAgfVxuXG4gIHJldHVybiBidWNrZXQ7XG59XG5cbmZ1bmN0aW9uIGdldExhdGVzdENvbnRlbnRNdGltZShsYXN0bW9kTWFwKSB7XG4gIGNvbnN0IGRhdGVzID0gT2JqZWN0LnZhbHVlcyhsYXN0bW9kTWFwKS5maWx0ZXIoKHZhbHVlKSA9PiB2YWx1ZSBpbnN0YW5jZW9mIERhdGUpO1xuXG4gIGlmIChkYXRlcy5sZW5ndGggPT09IDApIHtcbiAgICByZXR1cm4gdW5kZWZpbmVkO1xuICB9XG5cbiAgcmV0dXJuIG5ldyBEYXRlKE1hdGgubWF4KC4uLmRhdGVzLm1hcCgoZGF0ZSkgPT4gZGF0ZS5nZXRUaW1lKCkpKSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRTaXRlbWFwTGFzdG1vZCgpIHtcbiAgY29uc3QgY29udGVudExhc3Rtb2QgPSBjb2xsZWN0TWFya2Rvd25MYXN0bW9kKHNlb0NvbnRlbnREaXIpO1xuICBjb25zdCBsYXRlc3RDb250ZW50TXRpbWUgPSBnZXRMYXRlc3RDb250ZW50TXRpbWUoY29udGVudExhc3Rtb2QpO1xuXG4gIHJldHVybiB7XG4gICAgLi4uKGxhdGVzdENvbnRlbnRNdGltZSA/IHsgJy9ibG9nLyc6IGxhdGVzdENvbnRlbnRNdGltZSB9IDoge30pLFxuICAgIC4uLmNvbnRlbnRMYXN0bW9kLFxuICB9O1xufVxuIl0sCiAgIm1hcHBpbmdzIjogIjtBQUFvVixTQUFTLG9CQUFvQjtBQUNqWCxPQUFPLFdBQVc7QUFDbEIsT0FBT0EsV0FBVTtBQUNqQixPQUFPQyxTQUFRO0FBa0NmLFNBQVMseUJBQXlCO0FBQ2xDLFNBQVMsYUFBYTtBQUN0QixTQUFTLDJCQUEyQjtBQUNwQyxPQUFPLGFBQWE7OztBQ3hDZ1csT0FBT0MsV0FBVTs7O0FDQTdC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LGNBQ0E7QUFBQSxjQUNBO0FBQUEsY0FDQTtBQUFBLGNBQ0E7QUFBQSxjQUNBO0FBQUEsY0FDQTtBQUFBLGNBQ0E7QUFBQSxjQUNBO0FBQUEsY0FDQTtBQUFBLGNBQ0E7QUFBQSxjQUNBO0FBQUEsY0FDQTtBQUFBLGNBQ0E7QUFBQSxjQUNBO0FBQUEsY0FDQTtBQUFBLGNBQ0E7QUFBQSxjQUNBO0FBQUEsY0FDQTtBQUFBLGNBQ0E7QUFBQSxjQUNBO0FBQUEsY0FDQTtBQUFBLGNBQ0E7QUFBQSxjQUNBO0FBQUEsY0FDQTtBQUFBLGNBQ0E7QUFBQSxZQUNGO0FBQUEsWUFDQSxlQUFlLENBQUMsbUJBQW1CLHVCQUF1QixLQUFLO0FBQUEsWUFDL0QsZ0JBQWdCO0FBQUEsY0FDZDtBQUFBLGNBQ0E7QUFBQSxjQUNBO0FBQUEsY0FDQTtBQUFBLGNBQ0E7QUFBQSxjQUNBO0FBQUEsWUFDRjtBQUFBLFlBQ0EsZ0JBQWdCLENBQUMsdUJBQXVCO0FBQUEsVUFDMUM7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLE1BQ0EsdUJBQXVCO0FBQUEsSUFDekI7QUFBQSxFQUNGO0FBQ0YsQ0FBQzsiLAogICJuYW1lcyI6IFsicGF0aCIsICJmcyIsICJwYXRoIiwgIl9fZGlybmFtZSIsICJwYXRoIiwgImZzIiwgInBhdGgiLCAicGF0aCIsICJmcyIsICJwYXRoIiwgImZzIl0KfQo=
