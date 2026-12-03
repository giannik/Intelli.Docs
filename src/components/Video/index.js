import React from 'react';
import videos from '@site/src/data/videos.json';
import styles from './styles.module.css';

// <Video slug="firm-morning" /> shows the video once src/data/videos.json has its YouTube id, and says it is coming until then.
// `part` says the chapter is covered by part of the video.
export default function Video({slug, part = false}) {
  const video = videos[slug];

  if (!video) {
    throw new Error(`Unknown video slug "${slug}": add it to src/data/videos.json.`);
  }

  const label = part ? 'Βίντεο (μέρος του):' : 'Βίντεο:';

  if (!video.youtubeId) {
    return (
      <div className={styles.pending} data-video-slug={slug}>
        <span className={styles.icon} aria-hidden="true">▶</span>
        <span>
          {label} «{video.title}». <em>Ετοιμάζεται και θα εμφανιστεί εδώ μόλις δημοσιευτεί.</em>
        </span>
      </div>
    );
  }

  return (
    <figure className={styles.figure} data-video-slug={slug}>
      <div className={styles.frame}>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}`}
          title={video.title}
          loading="lazy"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
      <figcaption>
        {label} «{video.title}»
      </figcaption>
    </figure>
  );
}
