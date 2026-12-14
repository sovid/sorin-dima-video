const { addonBuilder, serveHTTP } = require("stremio-addon-sdk");
const Parser = require("rss-parser");

const parser = new Parser();

const CHANNEL_ID = "UCcMO7kUuOnz6Uf-ohDEt-Bw";

const manifest = {
  id: "com.sorindima.video",
  version: "1.0.0",
  name: "SORIN DIMA VIDEO",
  description: "Videoclipurile canalului Sorin Dima",
  resources: ["catalog", "meta", "stream"],
  types: ["movie"],
  catalogs: [
    {
      type: "movie",
      id: "sorin-dima-videos",
      name: "SORIN DIMA VIDEO"
    }
  ],
  idPrefixes: ["yt_"]
};

const builder = new addonBuilder(manifest);

builder.defineCatalogHandler(async () => {
const feed = await parser.parseURL(
    "https://www.youtube.com/feeds/videos.xml?channel_id=" + CHANNEL_ID
  );

  const metas = feed.items.map(video => {
    const videoId = video.id.split(":").pop();

    return {
      id: "yt_" + videoId,
      type: "movie",
      name: video.title,
      poster: "https://i.ytimg.com/vi/" + videoId + "/hqdefault.jpg",
      description: video.contentSnippet || ""
    };
  });

  return { metas };
});
builder.defineMetaHandler(async ({ type, id }) => {
    if (type !== "movie" || !id.startsWith("yt_")) {
        return { meta: {} };
    }

    const feed = await parser.parseURL(
        "https://www.youtube.com/feeds/videos.xml?channel_id=" + CHANNEL_ID
    );

    const videoId = id.replace("yt_", "");
    const video = feed.items.find(item =>
        item.id.split(":").pop() === videoId
    );

    if (!video) {
        return { meta: {} };
    }

    return {
        meta: {
            id: "yt_" + videoId,
            type: "movie",
            name: video.title,
            poster: "https://i.ytimg.com/vi/" + videoId + "/hqdefault.jpg",
            posterShape: "landscape",
            description: video.contentSnippet || ""
        }
    };
});
builder.defineStreamHandler(async ({ id }) => {
    const videoId = id.replace("yt_", "");
    return {
        streams: [{
            title: "YouTube",
            ytId: videoId
        }]
    };
});

serveHTTP(builder.getInterface(), {
  port: process.env.PORT || 7000
});
