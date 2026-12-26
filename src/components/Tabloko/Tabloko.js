'use client';
import React, { useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import {
  mdiArrowTopRight, mdiCards, mdiCodeTags, mdiDice5, mdiLighthouse, mdiPencil, mdiPlay,
} from '@mdi/js';
import { TABLOKO } from '@/data/tabloko';
import styles from './Tabloko.module.css';

// Les deux captures de chaque jeu proviennent des écrans de la vitrine Tabloko.
const games = [
  { id: 'millions', name: 'Rue des Millions', color: '#3ddba4', icon: mdiDice5 },
  { id: 'drawguess', name: 'Dessine et devine', color: '#ffb020', icon: mdiPencil },
  { id: 'pioche', name: 'Pioche d’enfer', color: '#ff7a6b', icon: mdiCards },
  { id: 'iles', name: 'Gare au Goéland', color: '#9ca7ff', icon: mdiLighthouse },
];

const Icon = ({ path }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d={path} />
  </svg>
);

// Dans Safari, le bouton ouvre la fiche du Finder. Dans la fiche elle-même,
// la légende explique ce que voit chaque joueur et les images sont zoomables.
export default function Tabloko({ onOpenProject, onZoom }) {
  const t = useTranslations('tabloko');
  const viewer = useTranslations('viewer');
  const [game, setGame] = useState(games[0]);
  const logo = <Image src="/images/projects/tabloko/logo.svg" alt="Tabloko" width={146} height={31} />;

  const screen = (device, width, height) => {
    const src = `/images/projects/tabloko/${game.id}-${device}.png`;
    const alt = t(`${device}Alt`, { game: game.name });
    const image = <Image src={src} alt={alt} width={width} height={height} unoptimized />;
    return onZoom ? (
      <button
        type="button"
        className={styles[device]}
        aria-label={viewer('imageZoomAria', { alt })}
        onClick={() => onZoom({ src, alt })}
      >
        {image}
      </button>
    ) : (
      <div className={styles[device]}>{image}</div>
    );
  };

  return (
    <section
      className={`${styles.showcase} ${onOpenProject ? styles.full : styles.embedded}`}
      style={{ '--accent': game.color }}
      aria-label="Tabloko"
    >
      <div className={styles.inner}>
        {onOpenProject && (
          <div className={styles.header}>
            {logo}
            <button type="button" onClick={onOpenProject}>
              <Icon path={mdiCodeTags} /> {t('project')}
            </button>
          </div>
        )}
        <div className={styles.hero}>
          <div className={styles.copy}>
            {onOpenProject ? (
              <>
                <h2>{t('board')} <span>{t('phones')}</span></h2>
                <p>{t('free')}</p>
              </>
            ) : (
              <>
                {logo}
                <div className={styles.caption} aria-live="polite">{t(game.id)}</div>
              </>
            )}
            <div className={styles.actions}>
              <a href={TABLOKO.playUrl} target="_blank" rel="noopener noreferrer">
                <Icon path={mdiPlay} /> {t('play')}
              </a>
              <a href={TABLOKO.website} target="_blank" rel="noopener noreferrer">
                {t('discover')} <Icon path={mdiArrowTopRight} />
              </a>
            </div>
          </div>
          <div className={styles.devices} key={game.id}>
            {screen('tv', 960, 540)}
            {screen('phone', 390, 664)}
          </div>
        </div>
        <div className={styles.games} role="group" aria-label={t('gallery')}>
          {games.map((item) => (
            <button
              key={item.id}
              type="button"
              style={{ '--color': item.color }}
              aria-pressed={game.id === item.id}
              onClick={() => setGame(item)}
            >
              <Icon path={item.icon} /> {item.name}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
