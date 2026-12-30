import browser from "webextension-polyfill";

import { initScreenshotPermissions } from "../../src/scripts/configuration/permissions";
import { captureWindowScreenshots } from "../../src/scripts/manager/functionality";
import {
  SCREENSHOT_PERMISSIONS,
  hasScreenshotPermission,
  requestScreenshotPermission,
} from "../../src/scripts/permissions";

const flushPromises = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 0));

const setUserAgent = (ua: string): void => {
  Object.defineProperty(window.navigator, "userAgent", {
    value: ua,
    configurable: true,
  });
};

describe("screenshot permissions helpers", (): void => {
  beforeEach((): void => {
    jest.restoreAllMocks();
  });

  test("hasScreenshotPermission checks <all_urls> via browser.permissions.contains", async (): Promise<void> => {
    const containsSpy = jest
      .spyOn(browser.permissions, "contains")
      .mockResolvedValue(true);

    const result = await hasScreenshotPermission();

    expect(result).toBe(true);
    expect(containsSpy).toHaveBeenCalledWith(SCREENSHOT_PERMISSIONS);
  });

  test("hasScreenshotPermission returns false if contains throws", async (): Promise<void> => {
    jest.spyOn(console, "warn").mockImplementation(() => {});
    jest
      .spyOn(browser.permissions, "contains")
      .mockRejectedValue(new Error("permission check failed"));

    const result = await hasScreenshotPermission();

    expect(result).toBe(false);
  });

  test("requestScreenshotPermission requests <all_urls>", async (): Promise<void> => {
    const requestSpy = jest
      .spyOn(browser.permissions, "request")
      .mockResolvedValue(true);

    const result = await requestScreenshotPermission();

    expect(result).toBe(true);
    expect(requestSpy).toHaveBeenCalledWith(SCREENSHOT_PERMISSIONS);
  });
});

describe("configuration Enable screenshots UI", (): void => {
  beforeEach((): void => {
    jest.restoreAllMocks();
    document.body.innerHTML = `
      <div id="permissions-container">
        <p id="screenshots-status"></p>
        <button id="enable-screenshots" type="button">Enable screenshots</button>
      </div>
    `;
  });

  test("displays disabled state when permission is already granted", async (): Promise<void> => {
    jest.spyOn(browser.permissions, "contains").mockResolvedValue(true);

    await initScreenshotPermissions();

    const btn = document.querySelector(
      "#enable-screenshots",
    ) as HTMLButtonElement;
    const status = document.querySelector("#screenshots-status") as HTMLElement;

    expect(btn.disabled).toBe(true);
    expect(btn.innerText).toBe("Screenshots enabled");
    expect(status.innerText).toMatch(/enabled/i);
  });

  test("requests permission and reloads extension on Firefox when granted", async (): Promise<void> => {
    setUserAgent(
      "Mozilla/5.0 (X11; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0",
    );
    jest.spyOn(browser.permissions, "contains").mockResolvedValue(false);
    const requestSpy = jest
      .spyOn(browser.permissions, "request")
      .mockResolvedValue(true);
    const reloadSpy = jest
      .spyOn(browser.runtime, "reload")
      .mockImplementation(() => {});

    await initScreenshotPermissions();

    const btn = document.querySelector(
      "#enable-screenshots",
    ) as HTMLButtonElement;
    expect(btn.disabled).toBe(false);

    btn.click();
    await flushPromises();

    expect(requestSpy).toHaveBeenCalledWith(SCREENSHOT_PERMISSIONS);
    expect(btn.disabled).toBe(true);
    expect(reloadSpy).toHaveBeenCalledTimes(1);
  });

  test("requests permission without reloading extension on Chrome when granted", async (): Promise<void> => {
    setUserAgent(
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36",
    );
    jest.spyOn(browser.permissions, "contains").mockResolvedValue(false);
    jest.spyOn(browser.permissions, "request").mockResolvedValue(true);
    const reloadSpy = jest
      .spyOn(browser.runtime, "reload")
      .mockImplementation(() => {});

    await initScreenshotPermissions();

    const btn = document.querySelector(
      "#enable-screenshots",
    ) as HTMLButtonElement;
    btn.click();
    await flushPromises();

    expect(btn.disabled).toBe(true);
    expect(reloadSpy).not.toHaveBeenCalled();
  });

  test("keeps button enabled and shows status when permission is denied", async (): Promise<void> => {
    setUserAgent(
      "Mozilla/5.0 (X11; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0",
    );
    jest.spyOn(browser.permissions, "contains").mockResolvedValue(false);
    jest.spyOn(browser.permissions, "request").mockResolvedValue(false);
    const reloadSpy = jest
      .spyOn(browser.runtime, "reload")
      .mockImplementation(() => {});

    await initScreenshotPermissions();

    const btn = document.querySelector(
      "#enable-screenshots",
    ) as HTMLButtonElement;
    const status = document.querySelector("#screenshots-status") as HTMLElement;

    btn.click();
    await flushPromises();

    expect(btn.disabled).toBe(false);
    expect(status.innerText).toMatch(/not granted/i);
    expect(reloadSpy).not.toHaveBeenCalled();
  });

  test("handles permission request errors gracefully", async (): Promise<void> => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    jest.spyOn(browser.permissions, "contains").mockResolvedValue(false);
    jest
      .spyOn(browser.permissions, "request")
      .mockRejectedValue(new Error("user gesture required"));

    await initScreenshotPermissions();

    const btn = document.querySelector(
      "#enable-screenshots",
    ) as HTMLButtonElement;
    const status = document.querySelector("#screenshots-status") as HTMLElement;

    btn.click();
    await flushPromises();

    expect(btn.disabled).toBe(false);
    expect(status.innerText).toMatch(/unable to request/i);
  });
});

describe("captureWindowScreenshots", (): void => {
  const makeWindowElems = (count: number): HTMLDivElement[] =>
    Array.from({ length: count }, () => {
      const div = document.createElement("div");
      div.style.backgroundImage = "url()";
      return div;
    });

  beforeEach((): void => {
    jest.restoreAllMocks();
  });

  test("skips capture and keeps placeholder when permission is not granted", async (): Promise<void> => {
    jest.spyOn(browser.permissions, "contains").mockResolvedValue(false);
    const captureSpy = jest.spyOn(browser.tabs, "captureVisibleTab");

    const elems = makeWindowElems(1);
    const windows = [{ id: 1 } as browser.Windows.Window];

    await captureWindowScreenshots(windows, elems);

    expect(captureSpy).not.toHaveBeenCalled();
    expect(elems[0].style.backgroundImage).toMatch(/^url\(["']?["']?\)$/);
  });

  test("skips cleanly when browser.tabs.captureVisibleTab is undefined", async (): Promise<void> => {
    const originalCapture = browser.tabs.captureVisibleTab;
    (browser.tabs as unknown as Record<string, unknown>).captureVisibleTab =
      undefined;
    const containsSpy = jest.spyOn(browser.permissions, "contains");

    try {
      const elems = makeWindowElems(1);
      const windows = [{ id: 1 } as browser.Windows.Window];

      await expect(
        captureWindowScreenshots(windows, elems),
      ).resolves.toBeUndefined();
      expect(containsSpy).not.toHaveBeenCalled();
      expect(elems[0].style.backgroundImage).toMatch(/^url\(["']?["']?\)$/);
    } finally {
      browser.tabs.captureVisibleTab = originalCapture;
    }
  });

  test("captures screenshots when granted and isolates per-window errors", async (): Promise<void> => {
    jest.spyOn(console, "warn").mockImplementation(() => {});
    jest.spyOn(browser.permissions, "contains").mockResolvedValue(true);
    jest
      .spyOn(browser.tabs, "captureVisibleTab")
      .mockRejectedValueOnce(new Error("Cannot capture privileged page"))
      .mockResolvedValueOnce("data:image/jpeg;base64,abc123");

    const elems = makeWindowElems(2);
    const windows = [
      { id: 1 } as browser.Windows.Window,
      { id: 2 } as browser.Windows.Window,
    ];

    await captureWindowScreenshots(windows, elems);

    expect(elems[0].style.backgroundImage).toMatch(/^url\(["']?["']?\)$/);
    expect(elems[1].style.backgroundImage).toContain(
      "data:image/jpeg;base64,abc123",
    );
  });
});
