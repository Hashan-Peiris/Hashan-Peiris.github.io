import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { blogs } from "./src/data/blogs";

// For https://<username>.github.io/ (user site), base should be "/"
export default defineConfig(({ mode }) => ({
  base: "/",
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [
    react(),
    mode === "development" && componentTagger(),
    {
      name: "github-pages-routes",
      apply: "build",
      generateBundle: {
        order: "post",
        handler(_options, bundle) {
          const index = bundle["index.html"];
          if (index?.type !== "asset") this.error("Missing website entry page");
          // Pages serves files directly when a reader opens or refreshes a blog URL.
          const entries = ["404.html", ...blogs.map(({ slug }) => `blog/${slug}/index.html`)];
          for (const fileName of entries) {
            this.emitFile({ type: "asset", fileName, source: index.source });
          }
        },
      },
    },
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
