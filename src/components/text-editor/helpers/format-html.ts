const formatHtml = async (raw: string) => {
  const [prettier, parserHtml] = await Promise.all([
    import('prettier/standalone'),
    import('prettier/plugins/html'),
  ]);

  return prettier.format(raw, {
    parser: 'html',
    plugins: [parserHtml],
    printWidth: 120,
    htmlWhitespaceSensitivity: 'ignore',
  });
};

export default formatHtml;
