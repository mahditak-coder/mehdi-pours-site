function normalizePath(pathname) {
  if (!pathname || pathname === '/') return '/';
  const withoutSlash = pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  return withoutSlash || '/';
}

/**
 * روتر ساده با تطبیق دقیق مسیر و متد.
 * resolve → { handler } | { status: 405, allow: [...] } | { status: 404 }
 */
export function createRouter() {
  /** @type {Map<string, Map<string, Function>>} */
  const routes = new Map();

  function add(method, path, handler) {
    const key = normalizePath(path);
    if (!routes.has(key)) routes.set(key, new Map());
    routes.get(key).set(String(method).toUpperCase(), handler);
    return router;
  }

  const router = {
    add,
    get(path, handler) {
      return add('GET', path, handler);
    },
    post(path, handler) {
      return add('POST', path, handler);
    },
    resolve(method, pathname) {
      const methods = routes.get(normalizePath(pathname));
      if (!methods) return { status: 404 };
      const handler = methods.get(String(method).toUpperCase());
      if (handler) return { handler };
      if (String(method).toUpperCase() === 'HEAD' && methods.has('GET')) {
        return { handler: methods.get('GET') };
      }
      return { status: 405, allow: [...methods.keys()] };
    },
  };

  return router;
}
