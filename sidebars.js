// One sidebar for the whole site, in sections. A new client (Mithril) is one more folder under docs/ plus one
// category like FireYuca's under "Run a validator".
const client = (dir, label, pages) => ({
  type: 'category',
  label,
  link: {type: 'doc', id: `${dir}/index`},
  items: pages.map((page) => `${dir}/${page}`),
});

module.exports = {
  docs: [
    'index',
    {
      type: 'category',
      label: 'Concepts',
      collapsible: false,
      items: ['concepts/how-it-works', 'concepts/fallback', 'concepts/architecture'],
    },
    {
      type: 'category',
      label: 'Run a validator',
      collapsible: false,
      items: [
        'run/joining',
        client('fireyuca', 'FireYuca', ['install', 'setup', 'check', 'hot-spare', 'operations', 'troubleshooting', 'configuration', 'metrics']),
        client('agaveyuca', 'AgaveYuca', ['install', 'setup', 'check', 'hot-spare', 'operations', 'troubleshooting', 'flags', 'metrics']),
        'run/endpoints',
      ],
    },
    {
      type: 'category',
      label: 'Reference',
      collapsible: false,
      items: ['reference/faq', 'reference/glossary', 'reference/releases'],
    },
  ],
};
