// @ts-check
import { readFileSync } from "node:fs";
import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";

const plugin = JSON.parse(readFileSync(new URL("../.claude-plugin/plugin.json", import.meta.url), "utf8"));

export default defineConfig({
  site: "https://boundary-map.meaningfool.net",
  vite: {
    define: {
      __VERSION__: JSON.stringify(plugin.version),
    },
  },
  integrations: [
    starlight({
      title: "boundary model",
      description: "Agent skills that keep a shared map of your system, for you and your agent, and plan changes against it.",
      // The tab icon is the site title's logo. icon.ico, drawn from it by scripts/draw-icons.mjs, is
      // for browsers without SVG icons; its size tells the others to keep the SVG. The names are not
      // favicon.*, which returned 404 before the icon existed: a browser that remembers the 404
      // would not ask again.
      favicon: "/icon.svg",
      head: [
        { tag: "link", attrs: { rel: "icon", href: "/icon.ico", sizes: "32x32" } },
        { tag: "meta", attrs: { property: "og:image", content: "https://boundary-map.meaningfool.net/share.png" } },
        { tag: "meta", attrs: { property: "og:image:width", content: "1200" } },
        { tag: "meta", attrs: { property: "og:image:height", content: "630" } },
        {
          tag: "meta",
          attrs: {
            property: "og:image:alt",
            content: "Boundary model skills: High-leverage agent chats with a shared map.",
          },
        },
        { tag: "meta", attrs: { name: "twitter:site", content: "@nonils" } },
        { tag: "meta", attrs: { name: "twitter:creator", content: "@nonils" } },
        { tag: "meta", attrs: { name: "twitter:image", content: "https://boundary-map.meaningfool.net/share.png" } },
        {
          tag: "meta",
          attrs: {
            name: "twitter:image:alt",
            content: "Boundary model skills: High-leverage agent chats with a shared map.",
          },
        },
      ],
      // No search box: the site has six pages.
      pagefind: false,
      // No list of the page's sections, on the right or at the top on phones.
      tableOfContents: false,
      sidebar: [
        { label: "What it is and why", link: "/" },
        "model",
        "skills",
        "install",
        "in-the-wild",
      ],
      customCss: [
        "@fontsource-variable/geist",
        "@fontsource-variable/geist-mono",
        "@fontsource-variable/bricolage-grotesque",
        "./src/styles/theme.css",
      ],
      components: {
        Header: "./src/components/starlight/Header.astro",
        Hero: "./src/components/starlight/Hero.astro",
        PageTitle: "./src/components/starlight/PageTitle.astro",
        Sidebar: "./src/components/starlight/Sidebar.astro",
        SiteTitle: "./src/components/starlight/SiteTitle.astro",
        ThemeProvider: "./src/components/starlight/ThemeProvider.astro",
        ThemeSelect: "./src/components/starlight/ThemeSelect.astro",
      },
      expressiveCode: {
        themes: ["min-dark", "min-light"],
        // No colour: text in the site's ink, comments and markup punctuation in its warm grey.
        customizeTheme(theme) {
          const dark = theme.type === "dark";
          for (const rule of theme.settings) {
            if (!rule.settings?.foreground) continue;
            const scopes = [rule.scope ?? []].flat().join(" ");
            const quiet = /comment|punctuation/.test(scopes);
            rule.settings.foreground = quiet ? (dark ? "#8f877b" : "#756d61") : dark ? "#efe9df" : "#1f1e1a";
          }
          return theme;
        },
        useStarlightUiThemeColors: true,
        defaultProps: { wrap: true, frame: "code" },
        styleOverrides: {
          borderRadius: "10px",
          borderColor: "var(--bm-line)",
          codeBackground: "var(--bm-panel)",
          codeFontFamily: "var(--__sl-font-mono)",
          codeFontSize: "0.8125rem",
          uiFontFamily: "var(--__sl-font)",
          frames: {
            shadowColor: "transparent",
            editorTabBarBackground: "var(--bm-panel)",
            editorActiveTabBackground: "var(--bm-panel)",
            editorActiveTabIndicatorTopColor: "transparent",
            editorActiveTabIndicatorBottomColor: "var(--bm-fg)",
            terminalTitlebarBackground: "var(--bm-panel)",
            terminalTitlebarBorderBottomColor: "var(--bm-line)",
            terminalTitlebarDotsOpacity: "0",
          },
        },
      },
    }),
  ],
});
