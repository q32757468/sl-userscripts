import { GM_getValue, GM_setValue } from "$";
import { Progress } from "./types";
import { timeToSeconds, upsertBy } from "@sl-userscripts/utils";
import { waitElement } from "@sl-userscripts/utils/dom";

const maxCount = 500;
const [, bvId] = location.pathname.split("/").filter(Boolean);
const progressList = GM_getValue<Progress[]>("progressList", []);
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

      const progress: Progress = { bvId, current, title, top };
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
  const videoEle = (await waitElement("video")) as HTMLVideoElement;
  const collectionItem = (await waitElement(
    `.video-pod__list .video-pod__item:nth-child(${bvProgress?.top})`
  )) as HTMLDivElement;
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
