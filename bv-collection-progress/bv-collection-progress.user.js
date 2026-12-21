// ==UserScript==
// @name         Bilibili Collection Progress
// @namespace    sl-userscripts
// @version      0.0.1
// @description  Save and restore playback progress for Bilibili video collections.
// @icon         https://vitejs.dev/logo.svg
// @match        https://www.bilibili.com/video/*
// @grant        GM_getValue
// @grant        GM_setValue
// @downloadURL  https://raw.githubusercontent.com/q32757468/sl-userscripts/main/bv-collection-progress/bv-collection-progress.user.js
// @updateURL    https://raw.githubusercontent.com/q32757468/sl-userscripts/main/bv-collection-progress/bv-collection-progress.user.js
// ==/UserScript==

(function () {
  "use strict";

  function upsertBy(arr, value, prop) {
    const newArr = [...arr];
    const index = newArr.findIndex((item) => item[prop] === value[prop]);
    if (index > -1) {
      newArr.splice(index, 1);
    }
    newArr.unshift(value);
    return newArr;
  }

  function timeToSeconds(timeString) {
    const parts = timeString.split(":").map(Number);

    if (parts.some(isNaN)) {
      throw new Error("Invalid time format");
    }

    if (parts.length === 2) {
      const [minutes, seconds] = parts;
      return minutes * 60 + seconds;
    }

    if (parts.length === 3) {
      const [hours, minutes, seconds] = parts;
      return hours * 3600 + minutes * 60 + seconds;
    }

    throw new Error("Invalid time format");
  }

  function waitElement(selector) {
    return new Promise((resolve) => {
      const el = document.querySelector(selector);
      if (el) {
        resolve(el);
        return;
      }

      const observer = new MutationObserver(() => {
        const found = document.querySelector(selector);
        if (found) {
          observer.disconnect();
          resolve(found);
        }
      });

      const target = document.documentElement || document.body;
      observer.observe(target, { childList: true, subtree: true });
    });
  }

  const maxCount = 500;
  const [, bvId] = location.pathname.split("/").filter(Boolean);
  const progressList = GM_getValue("progressList", []);
  const bvProgress = progressList.find((item) => item.bvId === bvId);

  const waiteTrueRender = async () => {
    return waitElement(".video-info-meta .copyright-icon path");
  };

  /**
   * 判断当前的集合是否仅从集合入口可进
   */
  const isStandaloneCollection = () => {
    return (
      document.querySelector(".video-pod .video-pod__header .header-top .title")
        ?.textContent === "视频选集"
    );
  };

  const storeProgress = async () => {
    const currentTimeEle = await waitElement(".bpx-player-ctrl-time-current");
    let preCurrent = "";

    const observer = new MutationObserver(() => {
      const current = currentTimeEle.textContent ?? "";
      if (current !== preCurrent) {
        const title =
          document
            .querySelector(".video-pod__list .video-pod__item.active")
            ?.textContent.split("\n")[0]
            .trim() ||
          document.querySelector(
            ".video-pod__list .simple-base-item.active .title-txt"
          )?.textContent ||
          "";

        const top =
          document
            .querySelector(".video-pod__header .amt")
            ?.textContent.split("/")[0]
            .replace("（", "") ?? "";

        const progress = { bvId, current, title, top };
        const list = upsertBy(progressList, progress, "bvId");
        GM_setValue("progressList", list.slice(0, maxCount));
        preCurrent = current;
      }
    });

    observer.observe(currentTimeEle, { childList: true });
  };

  const showProgress = async () => {
    if (!bvProgress) return;
    console.log("[bv-collection-progress]", bvProgress);

    await waiteTrueRender();

    const container = document.querySelector(".video-info-meta .copyright-text");
    if (container) {
      container.innerHTML = `${bvProgress?.title} 时间:${bvProgress?.current} 集数:${bvProgress?.top}`;
    }
  };

  const quickJump = async () => {
    if (!bvProgress?.current) return;
    const videoEle = await waitElement("video");
    const collectionItem = await waitElement(
      `.video-pod__list .video-pod__item:nth-child(${bvProgress?.top})`
    );
    if (collectionItem.className.includes("active")) return;

    await waiteTrueRender();

    collectionItem?.click();
    videoEle.currentTime = timeToSeconds(bvProgress.current);
  };

  const main = async () => {
    console.log("[bv-collection-progress] launched");

    if (isStandaloneCollection()) {
      storeProgress();
      showProgress();
      quickJump();
      console.log("[bv-collection-progress] standalone collection detected");
    } else {
      console.log("[bv-collection-progress] no standalone collection detected");
    }
  };

  main();
})();
