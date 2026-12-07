import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useHistory, useLocation, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCaretDown, faCaretUp } from '@fortawesome/free-solid-svg-icons';
import collections from '../../data/PhotoCollections';
import { getFullUrlForImage, getFullUrlForViewerImage } from '../../util/PhotoActions';
import { readPhotoMetadata } from '../../util/PhotoMetadata';
import { HeaderText, GrayText, PhotoMetadataText } from '../../components/view/Text';
import { SmallGrayTextButton } from '../../components/view/Button';
import { PhotoContentControlsContainer } from '../../components/view/Container';
import Fade from './Fade';
import NotFound from './NotFound';
import useSlideNavigation from './useSlideNavigation';

const Slide = styled(Fade)`
  width: 100%; height: 100%; min-height: 0;
  display: grid; place-items: center;
`;
const Stage = styled.section`
  position: fixed; inset: max(10%, 64px) 10% max(10%, 66px);
  display: grid; place-items: center; text-align: center;
  touch-action: pan-x pinch-zoom;
  h1 { margin-bottom: 15px; }
  button { margin-top: 60px; font-size: 20px; }
  figure {
    margin: 0; display: flex; flex-direction: column; align-items: center;
    width: 100%; height: 100%; min-height: 0; justify-content: center;
  }
  figure a { display: contents; }
  img { display: block; min-height: 0; max-width: 100%; max-height: 100%; object-fit: contain; }
  img { opacity: 0; transition: opacity 200ms ease-out; }
  img[data-loaded="true"] { opacity: 1; }
  @media (prefers-reduced-motion: reduce) { img { transition: none; } }
  a:focus-visible img { outline: 2px solid ${({ theme }) => theme.colors.current}; }
  figcaption { flex: none; }
`;
const Controls = styled(PhotoContentControlsContainer)`
  color: ${({ theme }) => theme.colors.gray}; font-size: 15px;
  button { min-width: 28px; min-height: 32px; }
  button:disabled { opacity: .35; }
  @media (max-width: 600px) { bottom: max(16px, env(safe-area-inset-bottom)); }
`;

function Photograph({ collection, page }) {
  const file = collection.content[page - 1];
  const original = getFullUrlForImage(file, collection.imageFolder);
  const width = window.innerWidth <= 600 ? 1280 : 2048;
  const [caption, setCaption] = useState('');
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let active = true;
    readPhotoMetadata(original).then(text => { if (active) setCaption(text); });
    return () => { active = false; };
  }, [original]);

  return (
    <figure>
      <a href={original} target="_blank" rel="noopener noreferrer">
        <img src={getFullUrlForViewerImage(file, collection.imageFolder, width)}
          data-loaded={loaded} onLoad={() => setLoaded(true)} onError={() => setLoaded(true)}
          alt={collection.title + ', photograph ' + page} />
      </a>
      {caption && <PhotoMetadataText as="figcaption">{caption}</PhotoMetadataText>}
    </figure>
  );
}

function selectedPage(files, query) {
  return files.indexOf(query.get('photo')) + 1;
}

function Viewer({ collection }) {
  const history = useHistory();
  const { search } = useLocation();
  const stage = useRef(null);
  const count = collection.content.length;
  const page = selectedPage(collection.content, new URLSearchParams(search));
  // Read the live history location so rapid gestures advance from the latest slide.
  const move = useCallback(delta => {
    const location = history.location;
    const query = new URLSearchParams(location.search);
    const current = selectedPage(collection.content, query);
    const next = Math.max(0, Math.min(count, current + delta));
    if (next === current) return;
    if (next === 0) query.delete('photo');
    else query.set('photo', collection.content[next - 1]);
    history.replace({ ...location, search: query.toString() });
  }, [collection, count, history]);
  useSlideNavigation(stage, move);

  return (
    <>
      <Stage ref={stage} aria-label={collection.title}>
        <Slide identity={page}>
          {page === 0 ? <div>
            <HeaderText>{collection.title}</HeaderText>
            <GrayText>{collection.subtitle}</GrayText>
            <SmallGrayTextButton aria-label="Start collection" onClick={() => move(1)}>↓</SmallGrayTextButton>
          </div> : <Photograph collection={collection} page={page} />}
        </Slide>
      </Stage>
      <Controls>
        <SmallGrayTextButton aria-label="Previous slide" disabled={page === 0} onClick={() => move(-1)}><FontAwesomeIcon icon={faCaretUp} /></SmallGrayTextButton>
        <span aria-live="polite">{page + 1} of {count + 1}</span>
        <SmallGrayTextButton aria-label="Next slide" disabled={page === count} onClick={() => move(1)}><FontAwesomeIcon icon={faCaretDown} /></SmallGrayTextButton>
      </Controls>
    </>
  );
}

export default function PhotoCollection() {
  const { collectionUrl } = useParams();
  return Object.prototype.hasOwnProperty.call(collections, collectionUrl)
    ? <Viewer key={collectionUrl} collection={collections[collectionUrl]} />
    : <NotFound />;
}
