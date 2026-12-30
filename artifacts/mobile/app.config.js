module.exports = ({ config }) => {
  const basePath = process.env.GITHUB_PAGES_BASE_PATH;
  if (!basePath) return config;

  return {
    ...config,
    experiments: {
      ...config.experiments,
      baseUrl: basePath.replace(/\/$/, ""),
    },
  };
};
