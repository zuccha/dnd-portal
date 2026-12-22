/// <reference types="vite/client" />

import { registerHooks } from "node:module";

// The language store needs browser storage. Keep it local to each test process.
Object.defineProperty(globalThis, "localStorage", { value: sessionStorage });

// Resolve the app's ~/ alias and extensionless TypeScript imports in Node.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("~/")) {
      specifier = new URL(`../src/${specifier.slice(2)}`, import.meta.url).href;
    }
    if (specifier.startsWith(".") || specifier.startsWith("file:")) {
      if (!specifier.split("/").at(-1)?.includes("."))
        return nextResolve(`${specifier}.ts`, context);
    }
    return nextResolve(specifier, context);
  },
});
