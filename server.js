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
    name: "Sorin video"
  },
  {
    type: "movie",
    id: "sorin-calatorii",
    name: "Călătorii"
  },
  {
    type: "movie",
    id: "sorin-tutoriale",
    name: "Tutoriale"
  },
],
idPrefixes: ["yt_"]
};

const builder = new addonBuilder(manifest);

builder.defineCatalogHandler(async ({ id }) => {
  let feed;

  if (id === "sorin-calatorii") {
    feed = await parser.parseURL(
      "https://www.youtube.com/feeds/videos.xml?playlist_id=PLGxIrLF7u-udj283uHCWPTv4ZW1BeFKn9"
    );
  } else if (id === "sorin-tutoriale") {
    feed = await parser.parseURL(
      "https://www.youtube.com/feeds/videos.xml?playlist_id=PLGxIrLF7u-ue0w3J9VJcYkvT-RtgdXJga"
    );
  } else {
    feed = await parser.parseURL(
      "https://www.youtube.com/feeds/videos.xml?channel_id=" + CHANNEL_ID
    );
  }

  let videos = feed.items.sort(
    (a, b) => new Date(b.pubDate) - new Date(a.pubDate)
  );

  if (id === "sorin-recente") {
    videos = videos.slice(0, 5);
  }

  const metas = videos.map(video => {
    const videoId = video.id.split(":").pop();
  const customPosters = {
  "wW6KsXYiEEU": "https://raw.githubusercontent.com/sovid/sorin-dima-video/f5ec8e333b7cbdd73d44f373a2c7093da05ce414/photo_2026-12-15_12-14-58.jpg",
  "7sMFGyXOYD0": "https://raw.githubusercontent.com/sovid/sorin-dima-video/a3bf2343369cf45fc01a4cc6ce503349b06654b6/photo_2026-12-15_13-52-56.jpg",
  "PJ0Ug1zzeoc": "https://raw.githubusercontent.com/sovid/sorin-dima-video/3d56345ee1c763542b886356d28c63067865485b/photo_2026-12-15_14-24-22.jpg",
  "S9hqMYH-SFY": "https://raw.githubusercontent.com/sovid/sorin-dima-video/7f5c659bd642a5caadc90c6d74a68a6f40e2da42/photo_2026-12-15_14-54-06.jpg"
};
const customPoster = customPosters[videoId] || "https://i.ytimg.com/vi/" + videoId + "/hqdefault.jpg";

    return {
      id: "yt_" + videoId,
      type: "movie",
      posterShape: "landscape",
      name: video.title,
      poster: customPoster,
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
const customPoster = videoId === "wW6KsXYiEEU"
  ? "https://raw.githubusercontent.com/sovid/sorin-dima-video/f5ec8e333b7cbdd73d44f373a2c7093da05ce414/photo_2026-12-15_12-14-58.jpg"
  : "https://i.ytimg.com/vi/" + videoId + "/hqdefault.jpg";
    return {
        meta: {
            id: "yt_" + videoId,
            type: "movie",
            name: video.title,
            poster: customPoster,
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
