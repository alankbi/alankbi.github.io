import {
  centered, cleanDraft, clampView, cropOf, frameOf, frameRatio, FRAMES, fromPlan, MAX_PHOTOS, movePhoto, movePhotos, newPost,
  splitByShape, startingDraft, toPlan, unusedPhotos, viewOf,
} from './InstagramPlan';

const sizes = { 'tall.jpg': [4000, 6000], 'wide.jpg': [6000, 4000], 'square.jpg': [3000, 3000], 'pano.jpg': [9000, 3000], 'odd.jpg': [3702, 5159] };
const names = Object.keys(sizes);
const sizeOf = name => sizes[name];
const collection = { title: 'Trip', imageFolder: '202601_trip', content: names };

test('crops stay inside the photo, keep the frame shape and survive a round trip', () => {
  names.forEach(name => FRAMES.forEach(({ id }) => {
    const ratio = frameRatio(newPost([name], id), sizeOf);
    [centered, { x: 0, y: 0, zoom: 1.7 }, { x: 1, y: .3, zoom: 99 }, { x: .4, y: .9, zoom: .2 }].forEach(view => {
      const [width, height] = sizes[name];
      const crop = cropOf(view, sizes[name], ratio);
      expect(crop.x).toBeGreaterThanOrEqual(0);
      expect(crop.y).toBeGreaterThanOrEqual(0);
      expect(crop.x + crop.width).toBeLessThanOrEqual(width);
      expect(crop.y + crop.height).toBeLessThanOrEqual(height);
      expect(Math.abs(crop.width / ratio - crop.height)).toBeLessThan(1.5);
      expect(crop.width).toBeGreaterThanOrEqual(1080);
      expect(cropOf(viewOf(crop, sizes[name], ratio), sizes[name], ratio)).toEqual(crop);
    });
  }));
});

test('centred crops use as much of the photo as fits', () => {
  expect(cropOf(centered, [4000, 6000], 4 / 5)).toEqual({ x: 0, y: 500, width: 4000, height: 5000 });
  expect(cropOf(centered, [6000, 4000], 1)).toEqual({ x: 1000, y: 0, width: 4000, height: 4000 });
  expect(clampView({ x: 0, y: 0, zoom: 2 }, [6000, 4000], 1)).toEqual({ x: 1 / 6, y: .25, zoom: 2 });
});

test('"Original" follows the first photo within the shapes Instagram accepts', () => {
  expect(frameRatio(newPost(['wide.jpg', 'tall.jpg'], 'original'), sizeOf)).toBe(1.5);
  expect(frameRatio(newPost(['tall.jpg'], 'original'), sizeOf)).toBe(.75);
  expect(frameRatio(newPost(['pano.jpg'], 'original'), sizeOf)).toBe(1.91);
});

test('fixed shapes run from tallest to widest, within what Instagram accepts', () => {
  const ratios = FRAMES.slice(1).map(({ ratio }) => ratio);
  expect(ratios).toEqual([...ratios].sort((a, b) => a - b));
  expect([ratios[0], ratios[ratios.length - 1]]).toEqual([.75, 1.91]);
});

test('starts with nothing grouped', () => {
  const draft = startingDraft();
  expect(draft.posts.map(post => post.photos)).toEqual([[]]);
  expect(unusedPhotos(draft, names)).toEqual(names);
});

test('until a shape is chosen, it suits the photos: mixed posts are square', () => {
  expect(frameOf(newPost(['tall.jpg', 'odd.jpg']), sizeOf)).toBe('4:5');
  expect(frameOf(newPost(['wide.jpg', 'pano.jpg']), sizeOf)).toBe('original');
  expect(frameOf(newPost(['tall.jpg', 'wide.jpg']), sizeOf)).toBe('1:1');
  expect(frameOf(newPost(['tall.jpg', 'wide.jpg'], '3:4'), sizeOf)).toBe('3:4');
});

test('several photos move together in order, into existing or new posts', () => {
  const start = { posts: [{ ...newPost(['a', 'b']), id: 'one' }], views: {} };
  expect(movePhotos(start, ['x', 'y'], { post: 'one', index: 1 }).posts[0].photos).toEqual(['a', 'x', 'y', 'b']);
  expect(movePhotos(start, ['x', 'y'], { post: 'new' }).posts.map(post => post.photos)).toEqual([['a', 'b'], ['x', 'y']]);
  const many = Array.from({ length: 30 }, (_, i) => `${i}`);
  expect(movePhotos(start, many, { post: 'one' }).posts[0].photos.length).toBe(MAX_PHOTOS);
});

const split = () => splitByShape(startingDraft(), names, sizeOf);

test('splitting by shape sorts only unused photos, led by the first, within the photo limit', () => {
  const draft = split();
  expect(draft.posts.map(post => post.photos)).toEqual([['tall.jpg', 'square.jpg', 'odd.jpg'], ['wide.jpg', 'pano.jpg']]);
  expect(splitByShape(startingDraft(), ['wide.jpg', 'tall.jpg'], sizeOf).posts[0].photos).toEqual(['wide.jpg']);
  const kept = splitByShape({ posts: [newPost(['wide.jpg'])], views: {} }, names, sizeOf);
  expect(kept.posts.map(post => post.photos)).toEqual([['wide.jpg'], ['tall.jpg', 'square.jpg', 'odd.jpg'], ['pano.jpg']]);
  const many = splitByShape(startingDraft(), Array.from({ length: 45 }, (_, i) => `${i}`), () => [2, 3]);
  expect(many.posts.map(post => post.photos.length)).toEqual([20, 20, 5]);
});

test('moving photos within, between, into new and out of posts', () => {
  const start = { posts: [{ ...newPost(['a', 'b', 'c']), id: 'one' }, { ...newPost(['d']), id: 'two' }], views: {} };
  const photos = draft => draft.posts.map(post => post.photos.join(''));
  expect(photos(movePhoto(start, 'a', { post: 'one', index: 3 }))).toEqual(['bca', 'd']);
  expect(photos(movePhoto(start, 'a', { post: 'one', index: 2 }))).toEqual(['bac', 'd']);
  expect(photos(movePhoto(start, 'c', { post: 'one', index: 0 }))).toEqual(['cab', 'd']);
  expect(photos(movePhoto(start, 'b', { post: 'one', index: 1 }))).toEqual(['abc', 'd']);
  expect(photos(movePhoto(start, 'a', { post: 'two', index: 0 }))).toEqual(['bc', 'ad']);
  expect(photos(movePhoto(start, 'z', { post: 'two' }))).toEqual(['abc', 'dz']);
  expect(photos(movePhoto(start, 'a', { post: 'new' }))).toEqual(['bc', 'd', 'a']);
  const without = movePhoto(start, 'a', { post: 'unused' });
  expect(photos(without)).toEqual(['bc', 'd']);
  expect(unusedPhotos(without, ['a', 'b', 'c', 'd'])).toEqual(['a']);
  const full = { posts: [{ ...newPost(Array.from({ length: MAX_PHOTOS }, (_, i) => `${i}`)), id: 'full' }, { ...newPost(['a']), id: 'one' }], views: {} };
  expect(movePhoto(full, 'a', { post: 'full' })).toBe(full);
});

test('a copied plan loads back exactly, even with chat text around it', () => {
  const draft = split();
  draft.posts[0] = { ...draft.posts[0], caption: 'Hello {world}\n\n#trip "quoted"', location: 'Seville, Spain', notes: 'Tag @friend' };
  draft.posts.push(newPost());
  draft.views['tall.jpg'] = { x: .45, y: .2, zoom: 1.3 };
  const plan = toPlan(draft, '2026-01/trip', collection, sizeOf);
  expect(plan.posts.length).toBe(2);
  expect(plan.posts[0].output).toEqual({ width: 1080, height: 1350 });
  const pasted = 'upload this please\n```json\n' + JSON.stringify(plan, null, 2) + '\n```\nthanks';
  const loaded = fromPlan(pasted, '2026-01/trip', collection, sizeOf);
  expect(loaded.missing).toEqual([]);
  expect(toPlan(loaded.draft, '2026-01/trip', collection, sizeOf)).toEqual(plan);
});

test('loading explains what is wrong, and skips photos that left the collection', () => {
  const plan = toPlan(split(), '2026-01/trip', collection, sizeOf);
  const load = (changes, url = '2026-01/trip') => fromPlan(JSON.stringify({ ...plan, ...changes }), url, collection, sizeOf);
  expect(() => fromPlan('hello', '2026-01/trip', collection, sizeOf)).toThrow(/complete plan/);
  expect(() => load({ type: 'x' })).toThrow(/isn't an Instagram plan/);
  expect(() => load({ version: 2 })).toThrow(/newer version/);
  expect(() => load({}, '2026-02/other')).toThrow('/photos/2026-01/trip/instagram');
  const smaller = { ...collection, content: names.slice(1) };
  const loaded = fromPlan(JSON.stringify(plan), '2026-01/trip', smaller, sizeOf);
  expect(loaded.missing).toEqual(['tall.jpg']);
  expect(loaded.draft.posts[0].photos).toEqual(['square.jpg', 'odd.jpg']);
});

test('stored drafts lose unknown and repeated photos', () => {
  const cleaned = cleanDraft({ posts: [{ photos: ['tall.jpg', 'gone.jpg'] }, { photos: ['tall.jpg', 'wide.jpg'] }] }, names);
  expect(cleaned.posts.map(post => post.photos)).toEqual([['tall.jpg'], ['wide.jpg']]);
  expect(cleaned.posts[0].frame).toBe('');
});
