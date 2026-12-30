"use strict";

import browser from "webextension-polyfill";

import * as logging from "./logging";

export const SCREENSHOT_PERMISSIONS: browser.Permissions.Permissions = {
  origins: ["<all_urls>"],
};

export const hasScreenshotPermission = async (): Promise<boolean> => {
  if (typeof browser.permissions?.contains !== "function") {
    return false;
  }

  try {
    return await browser.permissions.contains(SCREENSHOT_PERMISSIONS);
  } catch (e) {
    logging.warning(`Failed to check screenshot permission: ${e}`);
    return false;
  }
};

export const requestScreenshotPermission = async (): Promise<boolean> => {
  if (typeof browser.permissions?.request !== "function") {
    return false;
  }

  return await browser.permissions.request(SCREENSHOT_PERMISSIONS);
};
