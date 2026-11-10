import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import path from "path";

import tailwind from "@astrojs/tailwind";
import starlightImageZoomPlugin from "starlight-image-zoom";
import starlightHeadingBadgesPlugin from "starlight-heading-badges";
import starlightSiteGraphPlugin from "starlight-site-graph";
import starlightSidebarTopicsPlugin from "starlight-sidebar-topics";
import starlightSidebarTopicsDropdownPlugin from "starlight-sidebar-topics-dropdown";

// https://astro.build/config
export default defineConfig({
  site: "https://docs.preimage.ai",
  output: "static",
  trailingSlash: "always",
  integrations: [
    starlight({
      title: "Preimage",
      logo: {
        src: "./src/assets/logo.svg",
        replacesTitle: false,
      },
      customCss: [
        "./src/styles/tailwind.css",
        "./src/styles/index.css",
        "@fontsource-variable/roboto-flex",
      ],
      plugins: [
        starlightImageZoomPlugin(),
        starlightHeadingBadgesPlugin(),
        // starlightSiteGraphPlugin(),
        // starlightSidebarTopicsDropdownPlugin(),
        starlightSidebarTopicsDropdownPlugin([
          // list all the topics here
          {
            label: "FAQ",
            link: "/faq",
            icon: "open-book",
            items: [
              {
                label: "FAQ",
                autogenerate: { directory: "faq" },
              },
            ],
          },
          {
            label: "Help Center",
            link: "/help-center",
            icon: "open-book",
            items: [
              { label: "Start here", link: "/help-center/" },
              ...[
                ["Getting started", "01. Getting Started"],
                ["Site capture", "02. Site Capture and Data Collection"],
                ["Projects and teams", "03. Project Management and Administration"],
                ["Uploads and processing", "04. Uploading and Processing Your Data"],
                ["Using the viewer", "05. Viewing and Analysis of 3D Models"],
                ["Annotations and collaboration", "06. Collaboration and Sharing"],
                ["Exports and integrations", "07. Integrations and Output Exports"],
                ["Mobile app", "08. Mobile App Capture and View"],
                ["Analysis and progress", "09. Advanced Workflows and Best Practices"],
                ["Troubleshooting", "10. FAQs and Troubleshooting"],
                ["Product updates", "11. Whats New and Release Notes"],
              ].map(([label, directory]) => ({
                label,
                autogenerate: { directory: `help-center/${directory}` },
                collapsed: true,
              })),
            ],
          },
          {
            label: "Changelog",
            link: "/changelog",
            icon: "seti:plan",
            items: [
              {
                label: "Changelog",
                autogenerate: { directory: "changelog" },
              },
            ],
          },
          {
            label: "Public API",
            link: "/public-api",
            icon: "forward-slash",
            items: [
              {
                label: "Public API",
                autogenerate: { directory: "public-api" },
              },
            ],
          },
        ]),
      ],
    }),
    tailwind({
      applyBaseStyles: false,
    }),
  ],
});
