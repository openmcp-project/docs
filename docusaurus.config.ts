import type * as Preset from '@docusaurus/preset-classic';
import type { Config } from '@docusaurus/types';
import { themes as prismThemes } from 'prism-react-renderer';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

const config: Config = {
  title: 'OpenControlPlane',
  tagline: 'Part of ApeiroRA and NeoNephos.',
  favicon: 'img/favicon.ico',

  headTags: [
    {
      tagName: 'script',
      attributes: {
        src: 'https://cmp.osano.com/16A0DbT9yDNIaQkvZ/af2b9f1f-3ac7-4a18-a99a-e487d04f08e6/osano.js',
      },
    },
  ],

  // Set the production url of your site here
  url: 'https://open-control-plane.io',
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  baseUrl: '/',

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: 'openmcp-project',
  projectName: 'docs',

  onBrokenLinks: 'throw',

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang. For example, if your site is Chinese, you
  // may want to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    }
  },
  themes: ['@docusaurus/theme-mermaid', '@cmfcmf/docusaurus-search-local'],
  clientModules: ['./src/clientModules/analytics.js'],

  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.ts',
          editUrl:
            'https://github.com/openmcp-project/docs/tree/main/',
          sidebarCollapsible: true,
          sidebarCollapsed: true,
          admonitions: {
            keywords: ['apply-to-onboarding-api', 'apply-to-gardener', 'apply-to-platform', 'apply-to-controlplane', 'apply-to'],
            extendDefaults: true,
          },
        },
        blog: {
          routeBasePath: "adrs",
          path: "adrs",
          showReadingTime: false,
          feedOptions: {
            type: null,
            xslt: true,
          },
          editUrl:
            'https://github.com/openmcp-project/docs/tree/main/',
          // Useful options to enforce blogging best practices
          onInlineTags: 'warn',
          onInlineAuthors: 'warn',
          blogSidebarTitle: 'All ADRs',
          blogSidebarCount: 'ALL',
          blogTitle: 'Architectural Decision Records (ADRs)',
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  plugins: [
    [
      '@docusaurus/plugin-client-redirects',
      {
        redirects: [
          {
            from: '/developers/overview/serviceprovider/develop',
            to: '/developers/serviceprovider/develop',
          },
          {
            from: '/developers/serviceprovider/service-providers',
            to: '/developers/serviceprovider/develop',
          },
          {
            from: '/reference/core/managedcontrolplane',
            to: '/reference/core/controlplane',
          },
          {
            from: '/users/concepts/managed-control-plane',
            to: '/users/concepts/controlplane',
          },
        ],
      },
    ],
  ],

  themeConfig: {
    // Replace with your project's social card
    image: 'img/opencontrolplane-icon-color.svg',
    navbar: {
      title: 'OpenControlPlane',
      logo: {
        alt: 'OpenControlPlane Logo',
        src: 'img/opencontrolplane-icon-color.svg',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'userDocs',
          position: 'left',
          label: 'Get Started',
        },
        {
          type: 'docSidebar',
          sidebarId: 'operatorDocs',
          position: 'left',
          label: 'Run Your Platform',
        },
        {
          type: 'docSidebar',
          sidebarId: 'developerDocs',
          position: 'left',
          label: 'Build Together',
        },
        {to: '/adrs', label: 'ADRs', position: 'left'},
        {
          type: 'docSidebar',
          sidebarId: 'communitySidebar',
          position: 'right',
          label: 'Community',
        },
        {
          type: 'docSidebar',
          sidebarId: 'referenceSidebar',
          position: 'right',
          label: 'CRD Browser',
          className: 'navbar-crd-browser',
        },
        {
          href: 'https://github.com/openmcp-project/docs',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Docs',
          items: [
            {
              label: 'Introduction',
              to: '/',
            },
          ],
        },
        {
          title: 'Community',
          items: [
            {
              label: 'ApeiroRA',
              href: 'https://apeirora.eu/',
            },
            {
              label: 'NeoNephos',
              href: 'https://neonephos.org/',
            },
                        {
              label: 'Crossplane Provider Community @ SAP',
              href: 'https://github.com/SAP/crossplane-provider-docs',
            },
          ],
        },
        {
          title: 'More',
          items: [
            {
              label: 'GitHub',
              href: 'https://github.com/openmcp-project',
            },
            {
              label: 'Terms of Service',
              href: 'https://www.sap.com/about/legal/terms-of-use.html',
            },
            {
              label: 'Imprint',
              href: 'https://www.sap.com/about/legal/impressum-se.html',
            }
          ],
        },
      ],
      copyright: `
        Copyright OpenControlPlane contributors.
        <br>
        This site is hosted by <a href="https://pages.github.com/">GitHub Pages</a>.
        Please see the <a href="https://docs.github.com/en/github/site-policy/github-privacy-statement">GitHub Privacy Statement</a> for any information how GitHub processes your personal data.
      `,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
