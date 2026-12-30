"use strict";

import browser from "webextension-polyfill";

import * as logging from "../logging";
import {
  hasScreenshotPermission,
  requestScreenshotPermission,
} from "../permissions";
import * as utils from "../utils";

export const initScreenshotPermissions = async (): Promise<void> => {
  const enableBtn = utils.queryOrThrow(
    "#enable-screenshots",
  ) as HTMLButtonElement;
  const statusElem = utils.queryOrThrow("#screenshots-status");

  const renderState = (enabled: boolean, message?: string): void => {
    enableBtn.disabled = enabled;
    enableBtn.innerText = enabled
      ? "Screenshots enabled"
      : "Enable screenshots";
    statusElem.innerText =
      message ??
      (enabled
        ? "Screenshot permission is enabled."
        : "Screenshot permission is not enabled.");
  };

  renderState(await hasScreenshotPermission());

  enableBtn.addEventListener("click", async () => {
    if (enableBtn.disabled) {
      return;
    }

    let granted = false;
    try {
      granted = await requestScreenshotPermission();
    } catch (e) {
      logging.error(`Failed to request screenshot permission: ${e}`);
      renderState(false, "Unable to request screenshot permission.");
      return;
    }

    if (granted) {
      renderState(true);
      if (utils.checkBrowser() === utils.Browser.FIREFOX) {
        // Firefox MV3 requires reloading the extension after granting <all_urls>
        // before browser.tabs.captureVisibleTab becomes available.
        browser.runtime.reload();
      }
    } else {
      renderState(
        false,
        "Permission was not granted. Window previews will stay blank.",
      );
    }
  });
};
