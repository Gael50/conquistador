// vite.config.ts
import { defineConfig } from "file:///C:/PROJET/Conquistador_Beta/workspace/app/frontend/node_modules/vite/dist/node/index.js";
import react from "file:///C:/PROJET/Conquistador_Beta/workspace/app/frontend/node_modules/@vitejs/plugin-react-swc/index.js";
import path4 from "path";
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiLCAicHJlcmVuZGVyL2Jsb2ctcm91dGVzLmpzIiwgInByZXJlbmRlci91dGlscy5qcyIsICJwcmVyZW5kZXIvYmxvZy1zaXRlbWFwLmpzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiQzpcXFxcUFJPSkVUXFxcXENvbnF1aXN0YWRvcl9CZXRhXFxcXHdvcmtzcGFjZVxcXFxhcHBcXFxcZnJvbnRlbmRcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIkM6XFxcXFBST0pFVFxcXFxDb25xdWlzdGFkb3JfQmV0YVxcXFx3b3Jrc3BhY2VcXFxcYXBwXFxcXGZyb250ZW5kXFxcXHZpdGUuY29uZmlnLnRzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9DOi9QUk9KRVQvQ29ucXVpc3RhZG9yX0JldGEvd29ya3NwYWNlL2FwcC9mcm9udGVuZC92aXRlLmNvbmZpZy50c1wiO2ltcG9ydCB7IGRlZmluZUNvbmZpZyB9IGZyb20gJ3ZpdGUnO1xuaW1wb3J0IHJlYWN0IGZyb20gJ0B2aXRlanMvcGx1Z2luLXJlYWN0LXN3Yyc7XG5pbXBvcnQgcGF0aCBmcm9tICdwYXRoJztcbmltcG9ydCB7IHZpdGVTb3VyY2VMb2NhdG9yIH0gZnJvbSAnQG1ldGFncHR4L3ZpdGUtcGx1Z2luLXNvdXJjZS1sb2NhdG9yJztcbmltcG9ydCB7IGF0b21zIH0gZnJvbSAnQG1ldGFncHR4L3dlYi1zZGsvcGx1Z2lucyc7XG5pbXBvcnQgeyB2aXRlUHJlcmVuZGVyUGx1Z2luIH0gZnJvbSAndml0ZS1wcmVyZW5kZXItcGx1Z2luJztcbmltcG9ydCBTaXRlbWFwIGZyb20gJ3ZpdGUtcGx1Z2luLXNpdGVtYXAnO1xuaW1wb3J0IHsgZ2V0QmxvZ1JvdXRlcyB9IGZyb20gJy4vcHJlcmVuZGVyL2Jsb2ctcm91dGVzLmpzJztcbmltcG9ydCB7IGdldFNpdGVtYXBMYXN0bW9kIH0gZnJvbSAnLi9wcmVyZW5kZXIvYmxvZy1zaXRlbWFwLmpzJztcblxuZnVuY3Rpb24gZXNjYXBlSHRtbEF0dHIoc3RyOiBzdHJpbmcpOiBzdHJpbmcge1xuICByZXR1cm4gc3RyXG4gICAgLnJlcGxhY2UoLyYvZywgJyZhbXA7JylcbiAgICAucmVwbGFjZSgvPC9nLCAnJmx0OycpXG4gICAgLnJlcGxhY2UoLz4vZywgJyZndDsnKVxuICAgIC5yZXBsYWNlKC9cIi9nLCAnJnF1b3Q7JylcbiAgICAucmVwbGFjZSgvJy9nLCAnJiMzOTsnKTtcbn1cblxucHJvY2Vzcy5lbnYuVklURV9BUFBfVElUTEUgPz89IHByb2Nlc3MuZW52Lk9WRVJWSUVXX1RJVExFID8/ICdzaGFkY251aSc7XG5wcm9jZXNzLmVudi5WSVRFX0FQUF9ERVNDUklQVElPTiA/Pz0gcHJvY2Vzcy5lbnYuT1ZFUlZJRVdfREVTQ1JJUFRJT04gPz8gJ0F0b21zIEdlbmVyYXRlZCBQcm9qZWN0JztcbnByb2Nlc3MuZW52LlZJVEVfQVBQX1RJVExFID0gZXNjYXBlSHRtbEF0dHIocHJvY2Vzcy5lbnYuVklURV9BUFBfVElUTEUpO1xucHJvY2Vzcy5lbnYuVklURV9BUFBfREVTQ1JJUFRJT04gPSBlc2NhcGVIdG1sQXR0cihwcm9jZXNzLmVudi5WSVRFX0FQUF9ERVNDUklQVElPTik7XG5wcm9jZXNzLmVudi5WSVRFX0FQUF9MT0dPX1VSTCA/Pz0gcHJvY2Vzcy5lbnYuT1ZFUlZJRVdfTE9HT19VUkwgPz8gJ2h0dHBzOi8vcHVibGljLWZyb250ZW5kLWNvcy5tZXRhZGwuY29tL21neC9pbWcvZmF2aWNvbl9hdG9tcy5pY28nO1xuXG4vLyBodHRwczovL3ZpdGVqcy5kZXYvY29uZmlnL1xuZXhwb3J0IGRlZmF1bHQgZGVmaW5lQ29uZmlnKCh7IGNvbW1hbmQgfSkgPT4ge1xuICBjb25zdCBibG9nUHJlcmVuZGVyUm91dGVzID0gY29tbWFuZCA9PT0gJ2J1aWxkJyA/IGdldEJsb2dSb3V0ZXMoKSA6IFtdO1xuXG4gIHJldHVybiB7XG4gICAgcGx1Z2luczogW1xuICAgICAgdml0ZVNvdXJjZUxvY2F0b3Ioe1xuICAgICAgICBwcmVmaXg6ICdtZ3gnLCAvLyBQcmVmaXggdXNlZCB0byBpZGVudGlmeSBzb3VyY2UgbG9jYXRpb25zOyBkbyBub3QgY2hhbmdlLlxuICAgICAgfSksXG4gICAgICByZWFjdCgpLFxuICAgICAgYXRvbXMoKSxcbiAgICAgIFNpdGVtYXAoe1xuICAgICAgICBob3N0bmFtZTogJ2h0dHBzOi8vYXRvbXMudGVtcGxhdGUuY29tJyxcbiAgICAgICAgbGFzdG1vZDogZ2V0U2l0ZW1hcExhc3Rtb2QoKSxcbiAgICAgICAgcmVhZGFibGU6IHRydWUsXG4gICAgICAgIGdlbmVyYXRlUm9ib3RzVHh0OiB0cnVlLFxuICAgICAgfSksXG4gICAgICAuLi4oYmxvZ1ByZXJlbmRlclJvdXRlcy5sZW5ndGggPiAwXG4gICAgICAgID8gdml0ZVByZXJlbmRlclBsdWdpbih7XG4gICAgICAgICAgICByZW5kZXJUYXJnZXQ6ICcjcm9vdCcsXG4gICAgICAgICAgICBwcmVyZW5kZXJTY3JpcHQ6IHBhdGgucmVzb2x2ZShfX2Rpcm5hbWUsICdwcmVyZW5kZXIvYmxvZy5qcycpLFxuICAgICAgICAgICAgYWRkaXRpb25hbFByZXJlbmRlclJvdXRlczogYmxvZ1ByZXJlbmRlclJvdXRlcyxcbiAgICAgICAgICB9KVxuICAgICAgICA6IFtdKSxcbiAgICBdLFxuICAgIHJlc29sdmU6IHtcbiAgICAgIGFsaWFzOiB7XG4gICAgICAgICdAJzogcGF0aC5yZXNvbHZlKF9fZGlybmFtZSwgJy4vc3JjJyksXG4gICAgICB9LFxuICAgIH0sXG4gICAgc2VydmVyOiB7XG4gICAgICBob3N0OiAnMC4wLjAuMCcsIC8vIExpc3RlbiBvbiBhbGwgbmV0d29yayBpbnRlcmZhY2VzLlxuICAgICAgcG9ydDogcGFyc2VJbnQocHJvY2Vzcy5lbnYuVklURV9QT1JUIHx8ICczMDAwJyksXG4gICAgICB3YXRjaDogeyB1c2VQb2xsaW5nOiB0cnVlLCBpbnRlcnZhbDogNjAwIH0sXG4gICAgfSxcbiAgICBidWlsZDoge1xuICAgICAgcm9sbHVwT3B0aW9uczoge1xuICAgICAgICBvdXRwdXQ6IHtcbiAgICAgICAgICBtYW51YWxDaHVua3M6IHtcbiAgICAgICAgICAgIC8vIFZlbmRvciBjaHVua3NcbiAgICAgICAgICAgICdyZWFjdC12ZW5kb3InOiBbJ3JlYWN0JywgJ3JlYWN0LWRvbSddLFxuICAgICAgICAgICAgJ3JvdXRlci12ZW5kb3InOiBbJ3JlYWN0LXJvdXRlci1kb20nXSxcbiAgICAgICAgICAgICd1aS12ZW5kb3InOiBbXG4gICAgICAgICAgICAgICdAcmFkaXgtdWkvcmVhY3QtYWNjb3JkaW9uJyxcbiAgICAgICAgICAgICAgJ0ByYWRpeC11aS9yZWFjdC1hbGVydC1kaWFsb2cnLFxuICAgICAgICAgICAgICAnQHJhZGl4LXVpL3JlYWN0LWFzcGVjdC1yYXRpbycsXG4gICAgICAgICAgICAgICdAcmFkaXgtdWkvcmVhY3QtYXZhdGFyJyxcbiAgICAgICAgICAgICAgJ0ByYWRpeC11aS9yZWFjdC1jaGVja2JveCcsXG4gICAgICAgICAgICAgICdAcmFkaXgtdWkvcmVhY3QtY29sbGFwc2libGUnLFxuICAgICAgICAgICAgICAnQHJhZGl4LXVpL3JlYWN0LWNvbnRleHQtbWVudScsXG4gICAgICAgICAgICAgICdAcmFkaXgtdWkvcmVhY3QtZGlhbG9nJyxcbiAgICAgICAgICAgICAgJ0ByYWRpeC11aS9yZWFjdC1kcm9wZG93bi1tZW51JyxcbiAgICAgICAgICAgICAgJ0ByYWRpeC11aS9yZWFjdC1ob3Zlci1jYXJkJyxcbiAgICAgICAgICAgICAgJ0ByYWRpeC11aS9yZWFjdC1sYWJlbCcsXG4gICAgICAgICAgICAgICdAcmFkaXgtdWkvcmVhY3QtbWVudWJhcicsXG4gICAgICAgICAgICAgICdAcmFkaXgtdWkvcmVhY3QtbmF2aWdhdGlvbi1tZW51JyxcbiAgICAgICAgICAgICAgJ0ByYWRpeC11aS9yZWFjdC1wb3BvdmVyJyxcbiAgICAgICAgICAgICAgJ0ByYWRpeC11aS9yZWFjdC1wcm9ncmVzcycsXG4gICAgICAgICAgICAgICdAcmFkaXgtdWkvcmVhY3QtcmFkaW8tZ3JvdXAnLFxuICAgICAgICAgICAgICAnQHJhZGl4LXVpL3JlYWN0LXNjcm9sbC1hcmVhJyxcbiAgICAgICAgICAgICAgJ0ByYWRpeC11aS9yZWFjdC1zZWxlY3QnLFxuICAgICAgICAgICAgICAnQHJhZGl4LXVpL3JlYWN0LXNlcGFyYXRvcicsXG4gICAgICAgICAgICAgICdAcmFkaXgtdWkvcmVhY3Qtc2xpZGVyJyxcbiAgICAgICAgICAgICAgJ0ByYWRpeC11aS9yZWFjdC1zbG90JyxcbiAgICAgICAgICAgICAgJ0ByYWRpeC11aS9yZWFjdC1zd2l0Y2gnLFxuICAgICAgICAgICAgICAnQHJhZGl4LXVpL3JlYWN0LXRhYnMnLFxuICAgICAgICAgICAgICAnQHJhZGl4LXVpL3JlYWN0LXRvYXN0JyxcbiAgICAgICAgICAgICAgJ0ByYWRpeC11aS9yZWFjdC10b2dnbGUnLFxuICAgICAgICAgICAgICAnQHJhZGl4LXVpL3JlYWN0LXRvZ2dsZS1ncm91cCcsXG4gICAgICAgICAgICAgICdAcmFkaXgtdWkvcmVhY3QtdG9vbHRpcCcsXG4gICAgICAgICAgICBdLFxuICAgICAgICAgICAgJ2Zvcm0tdmVuZG9yJzogWydyZWFjdC1ob29rLWZvcm0nLCAnQGhvb2tmb3JtL3Jlc29sdmVycycsICd6b2QnXSxcbiAgICAgICAgICAgICd1dGlscy12ZW5kb3InOiBbXG4gICAgICAgICAgICAgICdheGlvcycsXG4gICAgICAgICAgICAgICdjbHN4JyxcbiAgICAgICAgICAgICAgJ3RhaWx3aW5kLW1lcmdlJyxcbiAgICAgICAgICAgICAgJ2NsYXNzLXZhcmlhbmNlLWF1dGhvcml0eScsXG4gICAgICAgICAgICAgICdkYXRlLWZucycsXG4gICAgICAgICAgICAgICdsdWNpZGUtcmVhY3QnLFxuICAgICAgICAgICAgXSxcbiAgICAgICAgICAgICdxdWVyeS12ZW5kb3InOiBbJ0B0YW5zdGFjay9yZWFjdC1xdWVyeSddLFxuICAgICAgICAgIH0sXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAgY2h1bmtTaXplV2FybmluZ0xpbWl0OiAxMDAwLFxuICAgIH0sXG4gIH07XG59KTtcbiIsICJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiQzpcXFxcUFJPSkVUXFxcXENvbnF1aXN0YWRvcl9CZXRhXFxcXHdvcmtzcGFjZVxcXFxhcHBcXFxcZnJvbnRlbmRcXFxccHJlcmVuZGVyXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJDOlxcXFxQUk9KRVRcXFxcQ29ucXVpc3RhZG9yX0JldGFcXFxcd29ya3NwYWNlXFxcXGFwcFxcXFxmcm9udGVuZFxcXFxwcmVyZW5kZXJcXFxcYmxvZy1yb3V0ZXMuanNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0M6L1BST0pFVC9Db25xdWlzdGFkb3JfQmV0YS93b3Jrc3BhY2UvYXBwL2Zyb250ZW5kL3ByZXJlbmRlci9ibG9nLXJvdXRlcy5qc1wiO2ltcG9ydCBwYXRoIGZyb20gJ25vZGU6cGF0aCc7XG5pbXBvcnQgeyBzZW9Db250ZW50RGlyLCBub3JtYWxpemVSb3V0ZUZyb21NYXJrZG93biwgY29sbGVjdE1hcmtkb3duRmlsZXMgfSBmcm9tICcuL3V0aWxzLmpzJztcblxuZXhwb3J0IGZ1bmN0aW9uIGdldEJsb2dSb3V0ZXMoKSB7XG4gIGNvbnN0IHJvdXRlcyA9IG5ldyBTZXQoWycvYmxvZy8nXSk7XG5cbiAgZm9yIChjb25zdCBmaWxlUGF0aCBvZiBjb2xsZWN0TWFya2Rvd25GaWxlcyhzZW9Db250ZW50RGlyKSkge1xuICAgIGNvbnN0IHJlbGF0aXZlUGF0aCA9IHBhdGgucmVsYXRpdmUoc2VvQ29udGVudERpciwgZmlsZVBhdGgpO1xuICAgIHJvdXRlcy5hZGQobm9ybWFsaXplUm91dGVGcm9tTWFya2Rvd24ocmVsYXRpdmVQYXRoKSk7XG4gIH1cblxuICByZXR1cm4gQXJyYXkuZnJvbShyb3V0ZXMpLnNvcnQoKTtcbn1cbiIsICJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiQzpcXFxcUFJPSkVUXFxcXENvbnF1aXN0YWRvcl9CZXRhXFxcXHdvcmtzcGFjZVxcXFxhcHBcXFxcZnJvbnRlbmRcXFxccHJlcmVuZGVyXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJDOlxcXFxQUk9KRVRcXFxcQ29ucXVpc3RhZG9yX0JldGFcXFxcd29ya3NwYWNlXFxcXGFwcFxcXFxmcm9udGVuZFxcXFxwcmVyZW5kZXJcXFxcdXRpbHMuanNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0M6L1BST0pFVC9Db25xdWlzdGFkb3JfQmV0YS93b3Jrc3BhY2UvYXBwL2Zyb250ZW5kL3ByZXJlbmRlci91dGlscy5qc1wiO2ltcG9ydCBmcyBmcm9tICdub2RlOmZzJztcbmltcG9ydCBwYXRoIGZyb20gJ25vZGU6cGF0aCc7XG5pbXBvcnQgeyBmaWxlVVJMVG9QYXRoIH0gZnJvbSAnbm9kZTp1cmwnO1xuXG5jb25zdCBjdXJyZW50RmlsZSA9IGZpbGVVUkxUb1BhdGgoaW1wb3J0Lm1ldGEudXJsKTtcbmNvbnN0IF9fZGlybmFtZSA9IHBhdGguZGlybmFtZShjdXJyZW50RmlsZSk7XG5jb25zdCBwcm9qZWN0Um9vdCA9IHBhdGgucmVzb2x2ZShfX2Rpcm5hbWUsICcuLicpO1xuXG5leHBvcnQgY29uc3Qgc2VvQ29udGVudERpciA9IHBhdGgucmVzb2x2ZShwcm9qZWN0Um9vdCwgJ3NlbycsICdjb250ZW50Jyk7XG5cbmV4cG9ydCBmdW5jdGlvbiBub3JtYWxpemVSb3V0ZUZyb21NYXJrZG93bihyZWxhdGl2ZVBhdGgpIHtcbiAgY29uc3Qgbm9ybWFsaXplZCA9IHJlbGF0aXZlUGF0aFxuICAgIC5yZXBsYWNlKC9cXFxcL2csICcvJylcbiAgICAucmVwbGFjZSgvXFwvaW5kZXhcXC5tZCQvLCAnJylcbiAgICAucmVwbGFjZSgvXFwubWQkLywgJycpO1xuXG4gIHJldHVybiBub3JtYWxpemVkID8gYC9ibG9nLyR7bm9ybWFsaXplZH0vYCA6ICcvYmxvZy8nO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29sbGVjdE1hcmtkb3duRmlsZXMoZGlyLCBidWNrZXQgPSBbXSkge1xuICBpZiAoIWZzLmV4aXN0c1N5bmMoZGlyKSkge1xuICAgIHJldHVybiBidWNrZXQ7XG4gIH1cblxuICBmb3IgKGNvbnN0IGVudHJ5IG9mIGZzLnJlYWRkaXJTeW5jKGRpciwgeyB3aXRoRmlsZVR5cGVzOiB0cnVlIH0pKSB7XG4gICAgaWYgKGVudHJ5Lm5hbWUuc3RhcnRzV2l0aCgnLicpKSB7XG4gICAgICBjb250aW51ZTtcbiAgICB9XG5cbiAgICBjb25zdCBmdWxsUGF0aCA9IHBhdGguam9pbihkaXIsIGVudHJ5Lm5hbWUpO1xuICAgIGlmIChlbnRyeS5pc0RpcmVjdG9yeSgpKSB7XG4gICAgICBjb2xsZWN0TWFya2Rvd25GaWxlcyhmdWxsUGF0aCwgYnVja2V0KTtcbiAgICAgIGNvbnRpbnVlO1xuICAgIH1cblxuICAgIGlmIChlbnRyeS5pc0ZpbGUoKSAmJiBlbnRyeS5uYW1lLmVuZHNXaXRoKCcubWQnKSkge1xuICAgICAgYnVja2V0LnB1c2goZnVsbFBhdGgpO1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiBidWNrZXQ7XG59XG4iLCAiY29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2Rpcm5hbWUgPSBcIkM6XFxcXFBST0pFVFxcXFxDb25xdWlzdGFkb3JfQmV0YVxcXFx3b3Jrc3BhY2VcXFxcYXBwXFxcXGZyb250ZW5kXFxcXHByZXJlbmRlclwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiQzpcXFxcUFJPSkVUXFxcXENvbnF1aXN0YWRvcl9CZXRhXFxcXHdvcmtzcGFjZVxcXFxhcHBcXFxcZnJvbnRlbmRcXFxccHJlcmVuZGVyXFxcXGJsb2ctc2l0ZW1hcC5qc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vQzovUFJPSkVUL0NvbnF1aXN0YWRvcl9CZXRhL3dvcmtzcGFjZS9hcHAvZnJvbnRlbmQvcHJlcmVuZGVyL2Jsb2ctc2l0ZW1hcC5qc1wiO2ltcG9ydCBmcyBmcm9tICdub2RlOmZzJztcbmltcG9ydCBwYXRoIGZyb20gJ25vZGU6cGF0aCc7XG5pbXBvcnQgeyBzZW9Db250ZW50RGlyLCBub3JtYWxpemVSb3V0ZUZyb21NYXJrZG93biwgY29sbGVjdE1hcmtkb3duRmlsZXMgfSBmcm9tICcuL3V0aWxzLmpzJztcblxuZnVuY3Rpb24gY29sbGVjdE1hcmtkb3duTGFzdG1vZChkaXIpIHtcbiAgY29uc3QgYnVja2V0ID0ge307XG5cbiAgZm9yIChjb25zdCBmdWxsUGF0aCBvZiBjb2xsZWN0TWFya2Rvd25GaWxlcyhkaXIpKSB7XG4gICAgY29uc3QgcmVsYXRpdmVQYXRoID0gcGF0aC5yZWxhdGl2ZShzZW9Db250ZW50RGlyLCBmdWxsUGF0aCk7XG4gICAgY29uc3Qgcm91dGUgPSBub3JtYWxpemVSb3V0ZUZyb21NYXJrZG93bihyZWxhdGl2ZVBhdGgpO1xuICAgIGJ1Y2tldFtyb3V0ZV0gPSBmcy5zdGF0U3luYyhmdWxsUGF0aCkubXRpbWU7XG4gIH1cblxuICByZXR1cm4gYnVja2V0O1xufVxuXG5mdW5jdGlvbiBnZXRMYXRlc3RDb250ZW50TXRpbWUobGFzdG1vZE1hcCkge1xuICBjb25zdCBkYXRlcyA9IE9iamVjdC52YWx1ZXMobGFzdG1vZE1hcCkuZmlsdGVyKCh2YWx1ZSkgPT4gdmFsdWUgaW5zdGFuY2VvZiBEYXRlKTtcblxuICBpZiAoZGF0ZXMubGVuZ3RoID09PSAwKSB7XG4gICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgfVxuXG4gIHJldHVybiBuZXcgRGF0ZShNYXRoLm1heCguLi5kYXRlcy5tYXAoKGRhdGUpID0+IGRhdGUuZ2V0VGltZSgpKSkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0U2l0ZW1hcExhc3Rtb2QoKSB7XG4gIGNvbnN0IGNvbnRlbnRMYXN0bW9kID0gY29sbGVjdE1hcmtkb3duTGFzdG1vZChzZW9Db250ZW50RGlyKTtcbiAgY29uc3QgbGF0ZXN0Q29udGVudE10aW1lID0gZ2V0TGF0ZXN0Q29udGVudE10aW1lKGNvbnRlbnRMYXN0bW9kKTtcblxuICByZXR1cm4ge1xuICAgIC4uLihsYXRlc3RDb250ZW50TXRpbWUgPyB7ICcvYmxvZy8nOiBsYXRlc3RDb250ZW50TXRpbWUgfSA6IHt9KSxcbiAgICAuLi5jb250ZW50TGFzdG1vZCxcbiAgfTtcbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBb1YsU0FBUyxvQkFBb0I7QUFDalgsT0FBTyxXQUFXO0FBQ2xCLE9BQU9BLFdBQVU7QUFDakIsU0FBUyx5QkFBeUI7QUFDbEMsU0FBUyxhQUFhO0FBQ3RCLFNBQVMsMkJBQTJCO0FBQ3BDLE9BQU8sYUFBYTs7O0FDTmdXLE9BQU9DLFdBQVU7OztBQ0E3QixPQUFPLFFBQVE7QUFDdlgsT0FBTyxVQUFVO0FBQ2pCLFNBQVMscUJBQXFCO0FBRnlNLElBQU0sMkNBQTJDO0FBSXhSLElBQU0sY0FBYyxjQUFjLHdDQUFlO0FBQ2pELElBQU1DLGFBQVksS0FBSyxRQUFRLFdBQVc7QUFDMUMsSUFBTSxjQUFjLEtBQUssUUFBUUEsWUFBVyxJQUFJO0FBRXpDLElBQU0sZ0JBQWdCLEtBQUssUUFBUSxhQUFhLE9BQU8sU0FBUztBQUVoRSxTQUFTLDJCQUEyQixjQUFjO0FBQ3ZELFFBQU0sYUFBYSxhQUNoQixRQUFRLE9BQU8sR0FBRyxFQUNsQixRQUFRLGdCQUFnQixFQUFFLEVBQzFCLFFBQVEsU0FBUyxFQUFFO0FBRXRCLFNBQU8sYUFBYSxTQUFTLFVBQVUsTUFBTTtBQUMvQztBQUVPLFNBQVMscUJBQXFCLEtBQUssU0FBUyxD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QUEsTUFDTixRQUFRO0FBQUEsUUFDTixVQUFVO0FBQUEsUUFDVixTQUFTLGtCQUFrQjtBQUFBLFFBQzNCLFVBQVU7QUFBQSxRQUNWLG1CQUFtQjtBQUFBLE1BQ3JCLENBQUM7QUFBQSxNQUNELEdBQUksb0JBQW9CLFNBQVMsSUFDN0Isb0JBQW9CO0FBQUEsUUFDbEIsY0FBYztBQUFBLFFBQ2QsaUJBQWlCQyxNQUFLLFFBQVEsa0NBQVcsbUJBQW1CO0FBQUEsUUFDNUQsMkJBQTJCO0FBQUEsTUFDN0IsQ0FBQyxJQUNELENBQUM7QUFBQSxJQUNQO0FBQUEsSUFDQSxTQUFTO0FBQUEsTUFDUCxPQUFPO0FBQUEsUUFDTCxLQUFLQSxNQUFLLFFBQVEsa0NBQVcsT0FBTztBQUFBLE1BQ3RDO0FBQUEsSUFDRjtBQUFBLElBQ0EsUUFBUTtBQUFBLE1BQ04sTUFBTTtBQUFBO0FBQUEsTUFDTixNQUFNLFNBQVMsUUFBUSxJQUFJLGFBQWEsTUFBTTtBQUFBLE1BQzlDLE9BQU8sRUFBRSxZQUFZLE1BQU0sVUFBVSxJQUFJO0FBQUEsSUFDM0M7QUFBQSxJQUNBLE9BQU87QUFBQSxNQUNMLGVBQWU7QUFBQSxRQUNiLFFBQVE7QUFBQSxVQUNOLGNBQWM7QUFBQTtBQUFBLFlBRVosZ0JBQWdCLENBQUMsU0FBUyxXQUFXO0FBQUEsWUFDckMsaUJBQWlCLENBQUMsa0JBQWtCO0FBQUEsWUFDcEMsYUFBYTtBQUFBLGNBQ1g7QUFBQSxjQUNBO0FBQUEsY0FDQTtBQUFBLGNBQ0E7QUFBQSxjQUNBO0FBQUEsY0FDQTtBQUFBLGNBQ0E7QUFBQSxjQUNBO0FBQUEsY0FDQTtBQUFBLGNBQ0E7QUFBQSxjQUNBO0FBQUEsY0FDQTtBQUFBLGNBQ0E7QUFBQSxjQUNBO0FBQUEsY0FDQTtBQUFBLGNBQ0E7QUFBQSxjQUNBO0FBQUEsY0FDQTtBQUFBLGNBQ0E7QUFBQSxjQUNBO0FBQUEsY0FDQTtBQUFBLGNBQ0E7QUFBQSxjQUNBO0FBQUEsY0FDQTtBQUFBLGNBQ0E7QUFBQSxjQUNBO0FBQUEsY0FDQTtBQUFBLFlBQ0Y7QUFBQSxZQUNBLGVBQWUsQ0FBQyxtQkFBbUIsdUJBQXVCLEtBQUs7QUFBQSxZQUMvRCxnQkFBZ0I7QUFBQSxjQUNkO0FBQUEsY0FDQTtBQUFBLGNBQ0E7QUFBQSxjQUNBO0FBQUEsY0FDQTtBQUFBLGNBQ0E7QUFBQSxZQUNGO0FBQUEsWUFDQSxnQkFBZ0IsQ0FBQyx1QkFBdUI7QUFBQSxVQUMxQztBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsTUFDQSx1QkFBdUI7QUFBQSxJQUN6QjtBQUFBLEVBQ0Y7QUFDRixDQUFDOyIsCiAgIm5hbWVzIjogWyJwYXRoIiwgInBhdGgiLCAiX19kaXJuYW1lIiwgInBhdGgiLCAiZnMiLCAicGF0aCIsICJwYXRoIiwgImZzIiwgInBhdGgiXQp9Cg==
