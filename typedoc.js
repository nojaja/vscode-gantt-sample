export default {
  entryPoints: ['src'],
  out: 'docs/api',
  plugin: ['typedoc-plugin-markdown'],
  hideBreadcrumbs: true,
  gitRevision: 'main',
};
