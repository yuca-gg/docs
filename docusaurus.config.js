// @ts-check
const {themes} = require('prism-react-renderer');

// Raise the tokens that fall under 4.5:1 on their code block background.
const codeLight = {...themes.vsLight, styles: [...themes.vsLight.styles, {types: ['attr-name'], style: {color: '#d00000'}}]};
const codeDark = {...themes.dracula, styles: [...themes.dracula.styles, {types: ['comment'], style: {color: '#8b9bd0'}}]};

/** @type {import('@docusaurus/types').Config} */
module.exports = {
  title: 'Yuca',
  favicon: 'img/favicon.png',
  tagline: 'Run your Solana validator with the Yuca block builder',
  url: 'https://yuca-gg.github.io',
  baseUrl: '/docs/',
  organizationName: 'yuca-gg',
  projectName: 'docs',
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  markdown: {mermaid: true, hooks: {onBrokenMarkdownLinks: 'throw'}},
  themes: [
    '@docusaurus/theme-mermaid',
    [
      require.resolve('@easyops-cn/docusaurus-search-local'),
      {
        docsRouteBasePath: '/',
        indexBlog: false,
        hashed: true,
        highlightSearchTermsOnTargetPage: true,
        language: ['en'],
      },
    ],
  ],
  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          routeBasePath: '/',
          sidebarPath: require.resolve('./sidebars.js'),
          editUrl: 'https://github.com/yuca-gg/docs/edit/main/',
        },
        blog: false,
        theme: {customCss: require.resolve('./src/css/custom.css')},
      }),
    ],
  ],
  themeConfig: {
    navbar: {
      logo: {alt: 'Yuca', src: 'img/logo-light.svg', srcDark: 'img/logo.svg'},
      items: [
        {href: 'https://github.com/yuca-gg', position: 'right', className: 'navbar-icon-github', 'aria-label': 'Yuca on GitHub'},
      ],
    },
    footer: {links: [{label: 'contact@yuca.gg', href: 'mailto:contact@yuca.gg'}], copyright: 'Yuca'},
    mermaid: {theme: {light: 'neutral', dark: 'dark'}},
    prism: {theme: codeLight, darkTheme: codeDark, additionalLanguages: ['toml', 'bash', 'ini']},
  },
};
