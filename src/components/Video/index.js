import React from 'react';
import Link from '@docusaurus/Link';
import videos from '@site/src/data/videos.json';
import pages from '@site/src/data/video-chapters.json';
import styles from './styles.module.css';

// <Video slug="firm-morning" /> shows the video once src/data/videos.json has its YouTube id, and says it is coming until then.
// `part` says the chapter is covered by part of the video. Once shown, it lists the video's chapters and links to the video's
// own page (src/data/video-chapters.json, written by scripts/video-pages.mjs); `page` is set on that page itself.
export default function Video({slug, part = false, page = false}) {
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

  const more = pages[slug];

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
        {more && !page && (
          <>
            {' · '}
            <Link to={more.page}>τα κεφάλαιά του και όσα λέει</Link>
          </>
        )}
      </figcaption>
      {more?.chapters?.length > 0 && (
        <ol className={styles.chapters} aria-label="Τα κεφάλαια του βίντεο">
          {more.chapters.map((chapter) => (
            <li key={chapter.time}>
              <a href={`https://www.youtube.com/watch?v=${video.youtubeId}&t=${seconds(chapter.time)}s`} target="_blank" rel="noopener noreferrer">
                <span className={styles.time}>{chapter.time}</span>
              </a>{' '}
              {chapter.title}
            </li>
          ))}
        </ol>
      )}
    </figure>
  );
}

function seconds(time) {
  return time.split(':').reduce((total, part) => total * 60 + Number(part), 0);
}
