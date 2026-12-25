// The Instagram planner's data: which photos go in which post, how each is cropped, and the text
// format that carries a finished plan to Claude and back. The photography repository's `instagram`
// skill reads this format, so bump `version` there and here together.
//
// draft: { posts: [{ id, frame, caption, location, notes, photos: [name] }], views: { name: view } }
// frame: a FRAMES id, or '' until one is chosen, which picks a shape that suits the photos.
// view:  { x, y, zoom }: the crop's centre as a share of the photo, and 1 = as much as fits.

export const ACCOUNT = 'snapping.bee';
export const MAX_PHOTOS = 20;
export const CAPTION_LIMIT = 2200;
export const OUTPUT_WIDTH = 1080;

// Instagram shows every photo in a post at one shape. "Original" follows the first photo, within
// the tallest and widest shapes Instagram accepts.
const TALLEST = 3 / 4;
const WIDEST = 1.91;
export const FRAMES = [
  { id: 'original', label: 'Original' },
  // Tallest to widest.
  { id: '3:4', label: '3:4', ratio: TALLEST },
  { id: '4:5', label: '4:5', ratio: 4 / 5 },
  { id: '1:1', label: '1:1', ratio: 1 },
  { id: '5:4', label: '5:4', ratio: 5 / 4 },
  { id: '4:3', label: '4:3', ratio: 4 / 3 },
  { id: '3:2', label: '3:2', ratio: 3 / 2 },
  { id: '16:9', label: '16:9', ratio: 16 / 9 },
  { id: '1.91:1', label: '1.91:1', ratio: WIDEST },
];
export const centered = { x: .5, y: .5, zoom: 1 };

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const makeId = () => Math.random().toString(36).slice(2, 8);

export function newPost(photos = [], frame = '') {
  return { id: makeId(), frame, caption: '', location: '', notes: '', photos };
}

// sizeOf(name) returns [width, height] in pixels throughout.
const isTall = ([width, height]) => width <= height;

export function frameOf(post, sizeOf) {
  if (post.frame) return post.frame;
  const tall = post.photos.filter(name => isTall(sizeOf(name))).length;
  if (!tall) return 'original';
  return tall === post.photos.length ? '4:5' : '1:1';
}

export function frameRatio(post, sizeOf) {
  const frame = frameOf(post, sizeOf);
  const { ratio } = FRAMES.find(({ id }) => id === frame) || FRAMES[0];
  if (ratio) return ratio;
  if (!post.photos.length) return 1;
  const [width, height] = sizeOf(post.photos[0]);
  return clamp(width / height, TALLEST, WIDEST);
}

const fullWidth = ([width, height], ratio) => Math.min(width, height * ratio);

// Don't zoom in past the size Instagram shows.
export const maxZoom = (size, ratio) => clamp(fullWidth(size, ratio) / OUTPUT_WIDTH, 1, 5);

// Keep the crop inside the photo.
export function clampView(view, size, ratio) {
  const zoom = clamp(view.zoom, 1, maxZoom(size, ratio));
  const width = fullWidth(size, ratio) / zoom;
  const halfX = width / size[0] / 2;
  const halfY = width / ratio / size[1] / 2;
  return { x: clamp(view.x, halfX, 1 - halfX), y: clamp(view.y, halfY, 1 - halfY), zoom };
}

// The crop in whole pixels of the uploaded photo, measured from its top left corner.
export function cropOf(view = centered, size, ratio) {
  const [photoWidth, photoHeight] = size;
  const { x, y, zoom } = clampView(view, size, ratio);
  // Height follows the rounded width, so loading a plan and copying it again changes nothing.
  const width = Math.min(photoWidth, Math.round(fullWidth(size, ratio) / zoom));
  const height = Math.min(photoHeight, Math.round(width / ratio));
  return {
    x: clamp(Math.round(x * photoWidth - width / 2), 0, photoWidth - width),
    y: clamp(Math.round(y * photoHeight - height / 2), 0, photoHeight - height),
    width,
    height,
  };
}

export function viewOf(crop, size, ratio) {
  return clampView({
    x: (crop.x + crop.width / 2) / size[0],
    y: (crop.y + crop.height / 2) / size[1],
    zoom: fullWidth(size, ratio) / crop.width,
  }, size, ratio);
}

// Grouping is the person's call: every photo starts out unused, beside one empty post.
export const startingDraft = () => ({ posts: [newPost()], views: {} });

// A shortcut that sorts unused photos into new posts, verticals apart from horizontals.
export function splitByShape(draft, names, sizeOf) {
  const unused = unusedPhotos(draft, names);
  const tall = unused.filter(name => isTall(sizeOf(name)));
  const groups = [tall, unused.filter(name => !tall.includes(name))];
  if (unused.length && !tall.includes(unused[0])) groups.reverse();
  const posts = draft.posts.filter(post => post.photos.length || post.caption || post.location || post.notes);
  groups.forEach(group => {
    for (let start = 0; start < group.length; start += MAX_PHOTOS) posts.push(newPost(group.slice(start, start + MAX_PHOTOS)));
  });
  return { ...draft, posts };
}

export const unusedPhotos = (draft, names) => names.filter(name => !draft.posts.some(post => post.photos.includes(name)));

// target: { post: a post's id, 'new' or 'unused'; index: where in that post, default last }
export function movePhoto(draft, name, { post: targetId, index = Infinity }) {
  const target = draft.posts.find(post => post.id === targetId);
  if (target && !target.photos.includes(name) && target.photos.length >= MAX_PHOTOS) return draft;
  const posts = draft.posts.map(post => {
    const from = post.photos.indexOf(name);
    if (from < 0 && post !== target) return post;
    const photos = post.photos.filter(other => other !== name);
    // Dropping further along the same post shifts everything after it back by one.
    if (post === target) photos.splice(from >= 0 && from < index ? index - 1 : index, 0, name);
    return { ...post, photos };
  });
  if (targetId === 'new') posts.push(newPost([name]));
  return { ...draft, posts };
}

// Moves several photos together, keeping their order. Stops at a full post.
export function movePhotos(draft, names, { post, index = Infinity }) {
  let target = post;
  return names.reduce((current, name, moved) => {
    const next = movePhoto(current, name, { post: target, index: index + moved });
    if (target === 'new') target = next.posts[next.posts.length - 1].id;
    return next;
  }, draft);
}

export function toPlan(draft, collectionUrl, collection, sizeOf) {
  return {
    about: 'Instagram plan from alanbi.com. To post it, follow the "instagram" skill in the alankbi/photography repository.',
    type: 'instagram-plan',
    version: 1,
    account: ACCOUNT,
    collection: collectionUrl,
    title: collection.title,
    imageFolder: collection.imageFolder,
    posts: draft.posts.filter(post => post.photos.length).map(post => {
      const ratio = frameRatio(post, sizeOf);
      return {
        id: post.id,
        frame: frameOf(post, sizeOf),
        output: { width: OUTPUT_WIDTH, height: Math.round(OUTPUT_WIDTH / ratio) },
        caption: post.caption.trim(),
        location: post.location.trim(),
        notes: post.notes.trim(),
        photos: post.photos.map(file => {
          const size = sizeOf(file);
          return { file, width: size[0], height: size[1], crop: cropOf(draft.views[file], size, ratio) };
        }),
      };
    }),
  };
}

const text = value => (typeof value === 'string' ? value : '');

// Tidy a draft from storage or a plan: known photos only, each used once.
export function cleanDraft(draft, names) {
  const seen = new Set();
  return {
    posts: draft.posts.map(post => ({
      id: text(post.id) || makeId(),
      frame: FRAMES.some(({ id }) => id === post.frame) ? post.frame : '',
      caption: text(post.caption),
      location: text(post.location),
      notes: text(post.notes),
      photos: post.photos.filter(name => names.includes(name) && !seen.has(name) && seen.add(name)).slice(0, MAX_PHOTOS),
    })),
    views: draft.views || {},
  };
}

// Reads a copied plan, with or without other text around it. Throws an Error worth showing.
export function fromPlan(source, collectionUrl, collection, sizeOf) {
  let plan;
  try {
    plan = JSON.parse(source.slice(source.indexOf('{'), source.lastIndexOf('}') + 1));
  } catch (error) {
    throw new Error("That doesn't look like a complete plan. Copy the whole thing and try again.");
  }
  if (!plan || plan.type !== 'instagram-plan' || !Array.isArray(plan.posts)) throw new Error("That isn't an Instagram plan.");
  if (plan.version !== 1) throw new Error('That plan was made by a newer version of this page.');
  if (plan.collection !== collectionUrl) throw new Error(`That plan is for ${plan.title || plan.collection}. Open it at /photos/${plan.collection}/instagram.`);

  const views = {};
  const missing = [];
  const posts = plan.posts.map(post => {
    const photos = (Array.isArray(post.photos) ? post.photos : []).filter(photo => {
      const known = photo && collection.content.includes(photo.file);
      if (!known) missing.push((photo && photo.file) || 'unnamed photo');
      return known;
    });
    const cleaned = { ...post, photos: photos.map(({ file }) => file) };
    const ratio = frameRatio(cleaned, sizeOf);
    photos.forEach(({ file, width, height, crop }) => {
      // Skip crops made for a photo that has since been replaced by one of another size.
      const size = sizeOf(file);
      if (crop && crop.width > 0 && width === size[0] && height === size[1]) views[file] = viewOf(crop, size, ratio);
    });
    return cleaned;
  });
  return { draft: cleanDraft({ posts, views }, collection.content), missing };
}
