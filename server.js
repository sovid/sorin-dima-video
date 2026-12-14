const { addonBuilder, serveHTTP } = require("stremio-addon-sdk");
const Parser = require("rss-parser");

const parser = new Parser();

const CHANNEL_ID = "UCcMO7kUuOnz6Uf-ohDEt-Bw";

const manifest = {
  id: "com.sorindima.video",
  version: "1.0.0",
  name: "SORIN DIMA VIDEO",
  description: "Videoclipurile canalului Sorin Dima",
  resources: ["catalog", "stream"],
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

builder.defineStreamHandler(async ({ id }) => {
  const videoId = id.replace("yt_", "");

  return {
    streams: [
      {
        title: "Deschide pe YouTube",
        externalUrl: "https://www.youtube.com/watch?v=" + videoId
      }
    ]
  };
});

serveHTTP(builder.getInterface(), {
  port: process.env.PORT || 7000
});
