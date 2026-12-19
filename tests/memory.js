// Used only by the local preview and integration tests.
export function memory() {
  const rows = new Map();
  return {
    async read(key) {
      return structuredClone(rows.get(key));
    },
    async write(key, value, etag) {
      if (rows.get(key)?.etag !== etag) return false;
      rows.set(key, { value: structuredClone(value), etag: (etag || 0) + 1 });
      return true;
    }
  };
}
