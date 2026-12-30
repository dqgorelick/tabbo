"use strict";

if (globalThis.chrome && globalThis.chrome.runtime) {
  globalThis.chrome.runtime.id = globalThis.chrome.runtime.id || "tabbo-test";
}

if (globalThis.browser && globalThis.browser.runtime) {
  globalThis.browser.runtime.id = globalThis.browser.runtime.id || "tabbo-test";
  if (!globalThis.browser.runtime.reload) {
    globalThis.browser.runtime.reload = jest.fn();
  }
}

if (globalThis.browser) {
  if (!globalThis.browser.permissions) {
    globalThis.browser.permissions = {
      contains: jest.fn(async () => false),
      request: jest.fn(async () => false),
      remove: jest.fn(async () => false),
      getAll: jest.fn(async () => ({ permissions: [], origins: [] })),
    };
  }

  if (globalThis.browser.tabs && !globalThis.browser.tabs.captureVisibleTab) {
    globalThis.browser.tabs.captureVisibleTab = jest.fn(async () => "");
  }
}
