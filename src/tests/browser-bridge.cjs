// Webpack alias used only by the local browser check.
exports.invoke = (_, payload) => window.benchInvoke(payload);
exports.router = { open: (path) => window.open(path) };
exports.view = { getContext: async () => ({ siteUrl: 'https://test.invalid' }) };
