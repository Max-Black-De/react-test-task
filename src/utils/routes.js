function configuredBasePath(publicUrl) {
  if (!publicUrl) return '';
  return new URL(publicUrl, window.location.origin).pathname.replace(/\/+$/, '');
}

export function getAppBasePath(pathname = window.location.pathname, publicUrl = process.env.PUBLIC_URL) {
  const basePath = configuredBasePath(publicUrl);
  return basePath && (pathname === basePath || pathname.startsWith(`${basePath}/`))
    ? basePath
    : '';
}

export function getAppPathname(pathname = window.location.pathname, publicUrl = process.env.PUBLIC_URL) {
  const basePath = getAppBasePath(pathname, publicUrl);
  return (basePath ? pathname.slice(basePath.length) : pathname) || '/';
}

export function getAppHref(path, pathname = window.location.pathname, publicUrl = process.env.PUBLIC_URL) {
  return `${getAppBasePath(pathname, publicUrl)}${path}` || '/';
}
