/** @type {import('next').NextConfig} */
const isGitHubPages = process.env.GITHUB_PAGES === "true";
const repoBase = isGitHubPages ? "/rewear" : "";

export default {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  basePath: repoBase,
  assetPrefix: isGitHubPages ? `${repoBase}/` : undefined,
};
