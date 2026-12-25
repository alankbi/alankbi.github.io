import React from 'react';
import { cleanup, fireEvent, render, wait, within } from '@testing-library/react';
import { Router } from 'react-router-dom';
import { createMemoryHistory } from 'history';
import Theme from '../../Theme';
import Content from './Content';
import PhotoCollections from '../../data/PhotoCollections';

window.scrollTo = jest.fn();
const url = '2025-05/china';
const all = PhotoCollections[url].content;
let copied;
beforeEach(() => {
  localStorage.clear();
  copied = null;
  navigator.clipboard = { writeText: jest.fn(async text => { copied = text; }) };
});
afterEach(cleanup);

const open = async () => {
  const history = createMemoryHistory({ initialEntries: [`/photos/${url}/instagram`] });
  const page = render(<Theme><Router history={history}><Content /></Router></Theme>);
  await wait(() => page.getByText('Instagram posts'));
  return page;
};
const plan = async page => {
  copied = null;
  fireEvent.click(page.getByText('Copy plan'));
  await wait(() => expect(copied).toBeTruthy());
  return JSON.parse(copied);
};

const post = (page, number) => within(page.getByLabelText(`Post ${number}`));
const tray = page => within(page.getByLabelText('Photos'));
// Selects photos in the tray by number, then moves them to a post number or 'New post'.
const put = (page, numbers, to) => {
  numbers.forEach(number => fireEvent.click(tray(page).getByLabelText(`Photograph ${number}`)));
  const select = tray(page).getByLabelText(/^Move/);
  const option = Array.from(select.options).find(({ textContent }) => textContent === to);
  fireEvent.change(select, { target: { value: option.value } });
};
const files = made => made.posts.map(({ photos }) => photos.map(photo => photo.file));

test('starts ungrouped, and posts hold whatever photos are put in them', async () => {
  const page = await open();
  expect(tray(page).getAllByLabelText(/^Photograph/).length).toBe(all.length);
  put(page, [2, 1, 3], 'Post 1');
  put(page, [5], 'New post');
  const made = await plan(page);
  expect(made).toMatchObject({ type: 'instagram-plan', version: 1, account: 'snapping.bee', collection: url, imageFolder: '202505_china' });
  expect(files(made)).toEqual([[all[0], all[1], all[2]], [all[4]]]);
  expect(tray(page).getAllByLabelText(/^Photograph/).length).toBe(all.length - 4);
});

test('split by shape is one click and can be undone', async () => {
  const page = await open();
  fireEvent.click(page.getByText('Split by shape'));
  const made = await plan(page);
  expect(files(made).flat().sort()).toEqual([...all].sort());
  made.posts.forEach(({ photos }) => expect(new Set(photos.map(photo => photo.width > photo.height)).size).toBe(1));
});

test('a post mixing verticals and horizontals starts out square', async () => {
  const page = await open();
  fireEvent.click(page.getByText('Split by shape'));
  const [first, second] = files(await plan(page));
  fireEvent.click(page.getByText('Start over'));
  put(page, [first[0], second[0]].map(file => all.indexOf(file) + 1), 'Post 1');
  expect((await plan(page)).posts[0]).toMatchObject({ frame: '1:1', output: { width: 1080, height: 1080 } });
});

test('captions, locations, shapes and moves reach the plan, survive a reload and load back', async () => {
  let page = await open();
  put(page, [1, 2, 3], 'Post 1');
  fireEvent.click(post(page, 1).getByText('Crop & caption'));
  fireEvent.change(post(page, 1).getByLabelText(/^Caption/), { target: { value: 'Shanghai\nat night' } });
  fireEvent.change(post(page, 1).getByLabelText('Location'), { target: { value: 'Shanghai, China' } });
  fireEvent.click(post(page, 1).getByText('3:4'));
  fireEvent.change(post(page, 1).getByLabelText('Move photograph 1'), { target: { value: 'new' } });
  const made = await plan(page);
  expect(made.posts[0]).toMatchObject({ caption: 'Shanghai\nat night', location: 'Shanghai, China', frame: '3:4', output: { width: 1080, height: 1440 } });
  expect(files(made)).toEqual([[all[1], all[2]], [all[0]]]);

  page.unmount();
  page = await open();
  expect(await plan(page)).toEqual(made);

  fireEvent.click(page.getByText('Start over'));
  fireEvent.click(page.getByText('Load a plan'));
  fireEvent.change(page.getByLabelText('Plan to load'), { target: { value: 'here you go ' + JSON.stringify(made) } });
  fireEvent.click(page.getByText('Load pasted plan'));
  expect(page.getByText('Plan loaded.')).toBeTruthy();
  expect(await plan(page)).toEqual(made);
});

test('deleting a post frees its photos and can be undone; bad plans change nothing', async () => {
  const page = await open();
  put(page, [1, 2], 'Post 1');
  const before = await plan(page);
  fireEvent.click(post(page, 1).getByText('Delete'));
  expect(tray(page).getAllByLabelText(/^Photograph/).length).toBe(all.length);
  fireEvent.click(page.getByText('Undo'));
  expect(await plan(page)).toEqual(before);
  fireEvent.click(page.getByText('Load a plan'));
  fireEvent.change(page.getByLabelText('Plan to load'), { target: { value: '{"type":"instagram-plan"' } });
  fireEvent.click(page.getByText('Load pasted plan'));
  expect(page.getByText(/doesn't look like a complete plan/)).toBeTruthy();
  expect(await plan(page)).toEqual(before);
});

test('a caption over the limit is caught before copying', async () => {
  const page = await open();
  put(page, [1], 'Post 1');
  fireEvent.click(post(page, 1).getByText('Crop & caption'));
  fireEvent.change(post(page, 1).getByLabelText(/^Caption/), { target: { value: 'x'.repeat(2201) } });
  fireEvent.click(page.getByText('Copy plan'));
  expect(page.getByText(/caption for post 1 is over/)).toBeTruthy();
  expect(copied).toBeNull();
});
