// @ts-check

import {themes as prismThemes} from 'prism-react-renderer';

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Intelli: Οδηγοί',
  tagline: 'Οδηγοί χρήσης και τεχνικοί οδηγοί για την κονσόλα του λογιστικού γραφείου και τις εργασίες πεδίου',
  favicon: 'img/favicon.svg',
  titleDelimiter: '|',

  future: {
    v4: true,
    faster: true,
  },

  // GitHub Pages project site. With a custom domain later: url = 'https://docs.example.gr', baseUrl = '/', and a static/CNAME.
  url: 'https://giannik.github.io',
  baseUrl: '/Intelli.Docs/',
  trailingSlash: false,

  organizationName: 'giannik',
  projectName: 'Intelli.Docs',

  // The manuals link to each other and to their own chapters, so a broken link or anchor fails the build.
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'throw',
    },
  },

  // Greek first. English comes later as a second locale (i18n/en/...), from the same English source the Greek is translated from.
  i18n: {
    defaultLocale: 'el',
    locales: ['el'],
    localeConfigs: {
      el: {label: 'Ελληνικά', htmlLang: 'el-GR'},
    },
  },

  themes: [
    [
      '@easyops-cn/docusaurus-search-local',
      /** @type {import("@easyops-cn/docusaurus-search-local").PluginOptions} */
      ({
        hashed: true,
        language: ['el', 'en'],
        indexBlog: false,
        docsRouteBasePath: '/',
        highlightSearchTermsOnTargetPage: true,
        explicitSearchResultPath: true,
        searchContextByPaths: [
          {label: 'Κονσόλα λογιστικού γραφείου', path: 'accountants'},
          {label: 'Εργασίες πεδίου', path: 'field-service'},
        ],
        useAllContextsWithNoSearchContext: true,
      }),
    ],
  ],

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.js',
          showLastUpdateTime: false,
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      colorMode: {
        defaultMode: 'light',
        respectPrefersColorScheme: true,
      },
      docs: {
        sidebar: {
          hideable: true,
        },
      },
      tableOfContents: {
        minHeadingLevel: 2,
        maxHeadingLevel: 3,
      },
      navbar: {
        title: 'Intelli · Οδηγοί',
        logo: {
          alt: 'Intelli',
          src: 'img/logo.svg',
        },
        items: [
          {
            type: 'docSidebar',
            sidebarId: 'accountants',
            position: 'left',
            label: 'Κονσόλα λογιστικού γραφείου',
          },
          {
            type: 'docSidebar',
            sidebarId: 'fieldService',
            position: 'left',
            label: 'Εργασίες πεδίου',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Κονσόλα λογιστικού γραφείου',
            items: [
              {label: 'Οδηγός χρήσης', to: '/accountants/user-guide'},
              {label: 'Τεχνικός οδηγός', to: '/accountants/technical-guide'},
            ],
          },
          {
            title: 'Εργασίες πεδίου',
            items: [{label: 'Οδηγός χρήσης', to: '/field-service/user-guide'}],
          },
        ],
        copyright: `© ${new Date().getFullYear()} Intelli. Οι οδηγοί ενημερώνονται μαζί με την εφαρμογή.`,
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
      },
    }),
};

export default config;
