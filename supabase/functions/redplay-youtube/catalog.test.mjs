import test from "node:test";
import assert from "node:assert/strict";
import { classify, publicEntry, seconds } from "./catalog.ts";

const video = {
  id: "FreshTest01",
  snippet: { title: "Lineage 2 Main", publishedAt: "2026-12-20T10:15:00Z", channelId: "channel", liveBroadcastContent: "none" },
  contentDetails: { duration: "PT42S" },
  status: { privacyStatus: "public", uploadStatus: "processed", embeddable: true }
};

test("Formats come from channel membership, not clip length", () => {
  assert.equal(publicEntry(video,"channel","videos").video_kind, "videos");
  assert.equal(publicEntry(video,"channel","shorts").video_kind, "shorts");
  assert.equal(seconds("PT1H5M8S"),3908);
  assert.equal(seconds("P1DT3M"),86580);
});

test("Only released, public channel uploads and finished broadcasts appear", () => {
  assert.equal(publicEntry(video,"other"),null);
  for (const privacyStatus of ["private","unlisted"]) {
    assert.equal(publicEntry({...video,status:{...video.status,privacyStatus}},"channel"),null);
  }
  for (const liveBroadcastContent of ["live","upcoming"]) {
    assert.equal(publicEntry({...video,snippet:{...video.snippet,liveBroadcastContent}},"channel","streams"),null);
  }
  assert.equal(publicEntry({...video,status:{...video.status,uploadStatus:"uploaded"}},"channel"),null);
  assert.equal(publicEntry({...video,contentDetails:{duration:"P0D"}},"channel"),null);
  const started = {actualStartTime:"2026-12-20T10:15:00Z"};
  assert.equal(publicEntry({...video,liveStreamingDetails:started},"channel"),null);
  const completed = {...started,actualEndTime:"2026-12-20T11:15:00Z"};
  assert.equal(publicEntry({...video,liveStreamingDetails:completed},"channel").video_kind,"streams");
});

test("Explicit versions override promo links. A comparison can belong to two filters", () => {
  assert.deepEqual(classify("Lineage 2 Main","Бонусы в Essence",["Lineage 2 Essence"]),["main"]);
  assert.deepEqual(classify("Lineage 2 Lite или Essence?"),["essence","basic"]);
  assert.deepEqual(classify("Lineage 2 Eva & Wolf"),["special"]);
  assert.deepEqual(classify("Lineage 2 Legacy", "", ["Lineage 2 Main"]),["legacy"]);
  assert.deepEqual(classify("Обновление","Бонусы Main https://example.com\nПатч в Л2 Эссенс"),["essence"]);
  assert.deepEqual(classify("Как начать?", "", ["#L2Basic"]),["basic"]);
  assert.deepEqual(classify("Как начать?", "", ["L2Main","L2Essence","L2Basic"]),[]);
  assert.deepEqual(classify("История игры"),[]);
});
