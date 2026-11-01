// Eski Android WebView'lar (Chrome 61–72) için eksik fonksiyonlar.
// Söz dizimi (?. ?? async…) derlemede dönüştürülüyor; bunlar ise çalışma anında gereken API'ler.

if (!Object.fromEntries) {
  Object.fromEntries = function <T>(entries: Iterable<readonly [PropertyKey, T]>): Record<PropertyKey, T> {
    const out: Record<PropertyKey, T> = {};
    for (const [k, v] of entries) out[k] = v;
    return out;
  } as typeof Object.fromEntries;
}

if (typeof globalThis === 'undefined') {
  (window as unknown as { globalThis: Window }).globalThis = window;
}

export {};
