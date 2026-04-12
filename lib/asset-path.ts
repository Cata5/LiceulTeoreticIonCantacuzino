const runtimeBasePath = process.env.__NEXT_ROUTER_BASEPATH ?? "";

function getRepositoryBasePath() {
  const repositorySlug = process.env.GITHUB_REPOSITORY ?? "";
  const repositoryName = repositorySlug.split("/")[1] ?? "";

  if (repositoryName) {
    return `/${repositoryName}`;
  }

  // Fallback for local/runtime cases where GITHUB_REPOSITORY is unavailable.
  return "/LiceulTeoreticIonCantacuzino";
}

const repositoryBasePath = getRepositoryBasePath();

export function resolveRuntimeAssetPath(value: string) {
  if (!value) {
    return value;
  }

  if (/^https?:\/\//i.test(value) || value.startsWith("data:")) {
    return value;
  }

  if (!value.startsWith("/")) {
    return value;
  }

  const normalized = value.replace(/\/{2,}/g, "/");

  if (runtimeBasePath && runtimeBasePath !== "/") {
    if (
      normalized === runtimeBasePath ||
      normalized.startsWith(`${runtimeBasePath}/`)
    ) {
      return normalized;
    }

    if (
      normalized === repositoryBasePath ||
      normalized.startsWith(`${repositoryBasePath}/`)
    ) {
      return `${runtimeBasePath}${normalized.slice(repositoryBasePath.length)}`;
    }

    return `${runtimeBasePath}${normalized}`;
  }

  if (normalized === repositoryBasePath) {
    return "/";
  }

  if (normalized.startsWith(`${repositoryBasePath}/`)) {
    return normalized.slice(repositoryBasePath.length);
  }

  return normalized;
}
