import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import styled, { createGlobalStyle } from 'styled-components';
import PhotoCollections from '../../data/PhotoCollections';
import { getPhotoSize } from '../../util/PhotoActions';
import {
  ACCOUNT, CAPTION_LIMIT, cleanDraft, cropOf, frameOf, frameRatio, FRAMES, fromPlan, MAX_PHOTOS, movePhotos, newPost,
  splitByShape, startingDraft, toPlan, unusedPhotos,
} from '../../util/InstagramPlan';
import { BackLink } from '../photos/PhotoStyles';
import CropEditor, { editorWidth } from '../instagram/CropEditor';
import CroppedPhoto from '../instagram/CroppedPhoto';
import useDragPhoto from '../instagram/useDragPhoto';
import NotFound from './NotFound';

const HideFooter = createGlobalStyle`.footer { display: none; }`;
const line = '#e4e4e0';
const thumbHeight = 92;

const Shell = styled.main`
  width: min(1120px, 92vw); margin-left: calc(50% - min(1120px, 92vw) / 2);
  padding-bottom: 80px; color: ${({ theme }) => theme.colors.text}; font-size: 15px; line-height: 1.5;
  * { box-sizing: border-box; }
  button, input, textarea, select { font: inherit; color: inherit; }
  button { cursor: pointer; border: 0; background: none; padding: 6px 0; min-height: 36px; color: #666; }
  button:hover { color: ${({ theme }) => theme.colors.current}; }
  button:disabled { opacity: .35; cursor: default; color: #666; }
  button:focus-visible, select:focus-visible, input:focus-visible, textarea:focus-visible, a:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.current}; outline-offset: 2px;
  }
  input[type='text'], textarea, select {
    width: 100%; border: 1px solid ${line}; border-radius: 6px; background: #fff; padding: 9px 11px; font-size: 16px;
  }
`;
const Bar = styled.header`
  position: sticky; top: 0; z-index: 5; background: ${({ theme }) => theme.colors.background};
  display: flex; flex-wrap: wrap; align-items: center; gap: 4px 22px; padding: 10px 0;
  border-bottom: 1px solid ${line};
  ${BackLink} { margin: 0; }
  h1 { font-size: 19px; font-weight: 500; letter-spacing: -.01em; margin: 0; flex: 1; white-space: nowrap; }
  @media (max-width: 600px) { h1 { flex-basis: 60%; } > :last-child { margin-left: auto; } }
`;
const Primary = styled.button`
  && { background: ${({ theme }) => theme.colors.current}; color: #fff; border-radius: 6px; padding: 8px 18px; min-height: 42px; font-weight: 500; }
  &&:hover { filter: brightness(.93); color: #fff; }
`;
const Notice = styled.div`
  display: flex; align-items: center; gap: 16px; padding: 10px 0; border-bottom: 1px solid ${line};
  p { margin: 0; flex: 1; }
`;
const Loader = styled.form`
  padding: 16px 0; border-bottom: 1px solid ${line};
  textarea { height: 130px; font-family: ui-monospace, Menlo, monospace; font-size: 13px; }
  > div { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 20px; margin-top: 10px; }
`;
const Section = styled.section`
  padding: 26px 0 30px; border-bottom: 1px solid ${line};
  &[data-over='true'] { background: #f1f4f2; box-shadow: -12px 0 #f1f4f2, 12px 0 #f1f4f2; }
  > header { display: flex; align-items: center; gap: 18px; margin-bottom: 14px; }
  h2 { font-size: 17px; font-weight: 500; margin: 0; }
  h2, header button { white-space: nowrap; }
  header small { color: #888; font-size: 14px; flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  @media (max-width: 600px) { > header { flex-wrap: wrap; gap: 2px 16px; } header small { flex: 1 1 60%; } }
`;
const Columns = styled.div`
  margin-top: 22px;
  display: grid; grid-template-columns: ${editorWidth}px minmax(0, 1fr); gap: 36px; align-items: start;
  @media (max-width: 760px) { grid-template-columns: minmax(0, 1fr); gap: 20px; > :first-child { width: 100%; max-width: ${editorWidth}px; margin: 0 auto; } }
`;
const Strip = styled.div`
  display: flex; flex-wrap: wrap; gap: 8px; min-height: ${thumbHeight}px;
  > p { margin: auto 0; color: #888; }
`;
const Thumb = styled.button`
  &&& { padding: 0; min-height: 0; height: ${thumbHeight}px; position: relative; touch-action: manipulation; user-select: none; -webkit-user-select: none; cursor: grab; }
  &[aria-pressed='true'] { box-shadow: 0 0 0 2px #fcfcfc, 0 0 0 4px ${({ theme }) => theme.colors.current}; }
  &[data-lifted='true'] { opacity: .3; }
  &[data-marker]::after {
    content: ''; position: absolute; top: 0; bottom: 0; width: 4px; border-radius: 2px;
    background: ${({ theme }) => theme.colors.current};
  }
  &[data-marker='before']::after { left: -6px; }
  &[data-marker='after']::after { right: -6px; }
`;
const Fields = styled.div`
  display: grid; gap: 14px;
  label { display: block; }
  label > span { display: flex; justify-content: space-between; font-size: 13px; color: #777; margin-bottom: 4px; }
  label > span em { font-style: normal; }
  em[data-over='true'] { color: #b3261e; }
  textarea { display: block; min-height: 112px; resize: vertical; }
`;
const Frames = styled.div`
  display: flex; flex-wrap: wrap; gap: 6px;
  button { padding: 5px 13px; border: 1px solid ${line}; border-radius: 18px; background: #fff; font-size: 14px; display: inline-flex; align-items: center; gap: 7px; }
  i { border: 1.5px solid currentColor; border-radius: 2px; opacity: .7; }
  button[aria-pressed='true'] { background: ${({ theme }) => theme.colors.current}; border-color: ${({ theme }) => theme.colors.current}; color: #fff; }
`;
const NewPost = styled.button`
  && { display: block; width: 100%; margin-top: 26px; padding: 30px 16px; border: 1px dashed #bbb; border-radius: 8px; }
  &&[data-over='true'] { border-color: ${({ theme }) => theme.colors.current}; background: #f1f4f2; }
`;
const Ghost = styled.div`
  position: fixed; z-index: 40; top: 0; left: 0; pointer-events: none; opacity: .92;
  box-shadow: 0 8px 26px rgba(0, 0, 0, .28);
  b { position: absolute; top: -10px; right: -10px; min-width: 24px; height: 24px; border-radius: 12px; text-align: center; font: 600 13px/24px inherit; color: #fff; background: ${({ theme }) => theme.colors.current}; }
`;

const count = number => `${number} photo${number === 1 ? '' : 's'}`;
const MoveSelect = styled.select`&&& { width: auto; padding: 6px 8px; font-size: 14px; }`;

function Planner({ collectionUrl, collection }) {
  const names = collection.content;
  const folder = collection.imageFolder;
  const sizeOf = useCallback(name => getPhotoSize(name, folder), [folder]);
  const storageKey = `instagram-draft:${collectionUrl}`;
  const [draft, setDraft] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved) return cleanDraft(saved, names);
    } catch (error) { /* Storage is optional, and a broken draft shouldn't lock the page. */ }
    return startingDraft();
  });
  // The post being cropped and captioned, and the photo shown there. Others stay compact for dragging.
  const [editing, setEditing] = useState({ post: null, photo: null });
  // Photos ticked in the tray, which then move together.
  const [picked, setPicked] = useState([]);
  // One message at a time: { text, undo: the draft to go back to, copy: text to copy by hand }
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pasted, setPasted] = useState('');
  const latest = useRef(draft);
  latest.current = draft;

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(draft)); } catch (error) { /* Storage is optional. */ }
  }, [draft, storageKey]);

  const change = useCallback((next, text) => {
    setNotice(text ? { text, undo: latest.current } : null);
    latest.current = next;
    setDraft(next);
  }, []);
  const changePost = (id, fields) => change({
    ...latest.current, posts: latest.current.posts.map(post => (post.id === id ? { ...post, ...fields } : post)),
  });
  const unused = useMemo(() => unusedPhotos(draft, names), [draft, names]);
  const together = name => (picked.includes(name) ? unused.filter(other => picked.includes(other)) : [name]);
  const move = (moving, target) => {
    if (target.post === 'unused' && moving.every(name => unused.includes(name))) return;
    const next = movePhotos(latest.current, moving, target);
    change(next);
    setPicked([]);
    const post = next.posts.find(({ id }) => id === target.post);
    if (post && !moving.every(name => post.photos.includes(name))) setNotice({ text: `A post holds up to ${MAX_PHOTOS} photos.` });
  };
  const [drag, startDrag] = useDragPhoto((name, target) => move(together(name), target));
  const over = drag && drag.target ? drag.target.post : null;

  const swapPosts = (index, other) => {
    const posts = [...draft.posts];
    [posts[index], posts[other]] = [posts[other], posts[index]];
    change({ ...draft, posts });
  };
  const load = text => {
    try {
      const { draft: next, missing } = fromPlan(text, collectionUrl, collection, sizeOf);
      change(next, missing.length ? `Plan loaded, without ${missing.join(', ')} (no longer in this collection).` : 'Plan loaded.');
      setLoading(false);
      setPasted('');
    } catch (error) { setNotice({ text: error.message }); }
  };
  const copy = async () => {
    const posts = draft.posts.filter(post => post.photos.length);
    if (!posts.length) { setNotice({ text: 'Add a photo to a post first.' }); return; }
    const long = draft.posts.findIndex(post => post.photos.length && post.caption.trim().length > CAPTION_LIMIT);
    if (long >= 0) { setNotice({ text: `The caption for post ${long + 1} is over Instagram's ${CAPTION_LIMIT.toLocaleString()} character limit.` }); return; }
    const text = JSON.stringify(toPlan(draft, collectionUrl, collection, sizeOf), null, 1);
    const blank = posts.filter(post => !post.caption.trim()).length;
    const done = `Copied ${posts.length} post${posts.length === 1 ? '' : 's'} for @${ACCOUNT}. Paste into Claude with “upload this on my Instagram for me please”.`
      + (blank ? ` ${blank === posts.length && blank > 1 ? 'None of them has' : `${blank} ${blank === 1 ? 'has' : 'have'} no`} ${blank === posts.length && blank > 1 ? 'a ' : ''}caption.` : '');
    try {
      await navigator.clipboard.writeText(text);
      setNotice({ text: done });
    } catch (error) { setNotice({ text: 'Copy this text:', copy: text }); }
  };

  const thumb = (name, index, area, ratio, isSelected, onSelect) => {
    const size = sizeOf(name);
    const shape = ratio || size[0] / size[1];
    const target = drag && drag.target && drag.target.post === area.id ? drag.target.index : -1;
    const marker = target === index ? 'before' : target === area.photos.length && index === target - 1 ? 'after' : undefined;
    return (
      <Thumb key={name} type="button" data-photo={name} data-lifted={Boolean(drag && together(drag.name).includes(name))} data-marker={marker}
        aria-pressed={isSelected} aria-label={`Photograph ${names.indexOf(name) + 1}`} style={{ width: thumbHeight * shape }}
        onPointerDown={startDrag(name)} onClick={onSelect}>
        <CroppedPhoto name={name} folder={folder} size={size} displayWidth={thumbHeight * shape}
          crop={ratio ? cropOf(draft.views[name], size, ratio) : { x: 0, y: 0, width: size[0], height: size[1] }} />
      </Thumb>
    );
  };
  const moveSelect = (moving, from) => (
    <MoveSelect aria-label={moving.length === 1 ? `Move photograph ${names.indexOf(moving[0]) + 1}` : 'Move selected photographs'} value=""
      onChange={event => move(moving, { post: event.target.value })}>
      <option value="" disabled>Move to…</option>
      {draft.posts.map((post, index) => post.id !== from && <option key={post.id} value={post.id}>Post {index + 1}</option>)}
      <option value="new">New post</option>
      {from !== 'unused' && <option value="unused">Not used</option>}
    </MoveSelect>
  );
  const pickedUnused = unused.filter(name => picked.includes(name));

  return (
    <Shell>
      <HideFooter />
      <Bar>
        <BackLink to={`/photos/${collectionUrl}`}>← {collection.title}</BackLink>
        <h1>Instagram posts</h1>
        <button type="button" onClick={() => change(startingDraft(), 'Started over.')}>Start over</button>
        <button type="button" aria-expanded={loading} onClick={() => setLoading(!loading)}>Load a plan</button>
        <Primary type="button" onClick={copy}>Copy plan</Primary>
      </Bar>
      <div aria-live="polite">
        {notice && (
          <Notice>
            <p>{notice.text}{notice.copy && <textarea readOnly rows={6} value={notice.copy} onFocus={event => event.target.select()} aria-label="Plan" />}</p>
            {notice.undo && <button type="button" onClick={() => change(notice.undo)}>Undo</button>}
            <button type="button" onClick={() => setNotice(null)}>Dismiss</button>
          </Notice>
        )}
      </div>
      {loading && (
        <Loader onSubmit={event => { event.preventDefault(); load(pasted); }}>
          <textarea value={pasted} onChange={event => setPasted(event.target.value)} aria-label="Plan to load"
            placeholder="Paste a plan here, or choose the plan.json saved in the collection's instagram folder" />
          <div>
            <button type="submit" disabled={!pasted.trim()}>Load pasted plan</button>
            <input type="file" accept=".json,.txt,application/json,text/plain" aria-label="Choose a plan file" onChange={event => {
              const file = event.target.files[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => load(String(reader.result));
              reader.readAsText(file);
              event.target.value = '';
            }} />
          </div>
        </Loader>
      )}

      <Section data-post="unused" data-over={over === 'unused'} aria-label="Photos">
        <header>
          <h2>{unused.length === names.length ? 'Photos' : 'Not used yet'}</h2>
          <small>{pickedUnused.length ? `${pickedUnused.length} selected` : unused.length ? count(unused.length) : ''}</small>
          {pickedUnused.length ? moveSelect(pickedUnused, 'unused') : null}
          {unused.length > 0 && <button type="button" onClick={() => setPicked(pickedUnused.length === unused.length ? [] : unused)}>{pickedUnused.length === unused.length ? 'Select none' : 'Select all'}</button>}
          {unused.length > 1 && <button type="button" onClick={() => change(splitByShape(draft, names, sizeOf), 'Split into vertical and horizontal posts.')}>Split by shape</button>}
        </header>
        <Strip>
          {unused.length ? unused.map((name, index) => thumb(name, index, { id: 'unused', photos: unused }, null, pickedUnused.includes(name),
            () => setPicked(picked.includes(name) ? picked.filter(other => other !== name) : [...pickedUnused, name])))
            : <p>Every photo is in a post. Drag one back here to leave it out.</p>}
        </Strip>
      </Section>

      {draft.posts.map((post, index) => {
        const ratio = frameRatio(post, sizeOf);
        const isOpen = editing.post === post.id && post.photos.length > 0;
        const name = post.photos.includes(editing.photo) ? editing.photo : post.photos[0];
        const edit = photo => setEditing({ post: post.id, photo });
        return (
          <Section key={post.id} data-post={post.id} data-over={over === post.id} aria-label={`Post ${index + 1}`}>
            <header>
              <h2>Post {index + 1}</h2>
              <small>{count(post.photos.length)}{post.photos.length > 0 && !isOpen && ` · ${FRAMES.find(({ id }) => id === frameOf(post, sizeOf)).label} · ${post.caption.trim() || 'No caption yet'}`}</small>
              {post.photos.length > 0 && <button type="button" aria-expanded={isOpen} onClick={() => (isOpen ? setEditing({ post: null, photo: null }) : edit(name))}>{isOpen ? 'Done' : 'Crop & caption'}</button>}
              <button type="button" disabled={!index} aria-label={`Move post ${index + 1} earlier`} onClick={() => swapPosts(index, index - 1)}>↑</button>
              <button type="button" disabled={index === draft.posts.length - 1} aria-label={`Move post ${index + 1} later`} onClick={() => swapPosts(index, index + 1)}>↓</button>
              <button type="button" onClick={() => change({ ...draft, posts: draft.posts.filter(({ id }) => id !== post.id) }, `Deleted post ${index + 1}.`)}>Delete</button>
            </header>
            <Strip>
              {post.photos.length ? post.photos.map((photo, position) => thumb(photo, position, post, ratio, isOpen && photo === name, () => edit(photo)))
                : <p>Drag photos here.</p>}
            </Strip>
            {isOpen && (
              <Columns>
                <CropEditor key={name} name={name} folder={folder} size={sizeOf(name)} ratio={ratio} view={draft.views[name]}
                  label={`photograph ${names.indexOf(name) + 1}`}
                  onChange={view => change({ ...latest.current, views: { ...latest.current.views, [name]: view } })}>
                  {moveSelect([name], post.id)}
                </CropEditor>
                <Fields>
                  <Frames role="group" aria-label="Shape">
                    {FRAMES.map(({ id, label, ratio: shape }) => (
                      <button key={id} type="button" aria-pressed={frameOf(post, sizeOf) === id} onClick={() => changePost(post.id, { frame: id })}>
                          {shape && <i style={{ width: 14 * Math.sqrt(shape), height: 14 / Math.sqrt(shape) }} />}{label}
                        </button>
                    ))}
                  </Frames>
                  <label>
                    <span>Caption <em data-over={post.caption.trim().length > CAPTION_LIMIT}>{post.caption.trim().length.toLocaleString()} / {CAPTION_LIMIT.toLocaleString()}</em></span>
                    <textarea value={post.caption} onChange={event => changePost(post.id, { caption: event.target.value })} />
                  </label>
                  <label>
                    <span>Location</span>
                    <input type="text" value={post.location} placeholder="Seville, Spain" onChange={event => changePost(post.id, { location: event.target.value })} />
                  </label>
                  <label>
                    <span>Anything else</span>
                    <input type="text" value={post.notes} placeholder="Tag @someone, turn off comments…" onChange={event => changePost(post.id, { notes: event.target.value })} />
                  </label>
                </Fields>
              </Columns>
            )}
          </Section>
        );
      })}

      <NewPost type="button" data-post="new" data-over={over === 'new'} onClick={() => change({ ...draft, posts: [...draft.posts, newPost()] })}>
        {drag ? 'Drop here to start a new post' : 'Add a post'}
      </NewPost>

      {drag && (() => {
        const size = sizeOf(drag.name);
        const width = Math.min(84, 84 * size[0] / size[1]);
        return (
          <Ghost style={{ width, height: width * size[1] / size[0], transform: `translate(${drag.x + 14}px, ${drag.y + 16}px)` }}>
            <CroppedPhoto name={drag.name} folder={folder} size={size} displayWidth={width} crop={{ x: 0, y: 0, width: size[0], height: size[1] }} />
            {together(drag.name).length > 1 && <b>{together(drag.name).length}</b>}
          </Ghost>
        );
      })()}
    </Shell>
  );
}

export default function InstagramPage() {
  const { collectionUrl } = useParams();
  const collection = PhotoCollections[collectionUrl];
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return collection ? <Planner key={collectionUrl} collectionUrl={collectionUrl} collection={collection} /> : <NotFound />;
}
