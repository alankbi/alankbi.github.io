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

test('opens with verticals and horizontals split, and copies a plan covering every photo', async () => {
  const page = await open();
  const made = await plan(page);
  expect(made).toMatchObject({ type: 'instagram-plan', version: 1, account: 'snapping.bee', collection: url, imageFolder: '202505_china' });
  expect(made.posts.length).toBe(2);
  expect(made.posts.flatMap(post => post.photos.map(photo => photo.file)).sort()).toEqual([...all].sort());
  made.posts.forEach(post => expect(new Set(post.photos.map(photo => photo.width > photo.height)).size).toBe(1));
});

test('captions, locations, shapes and moves reach the plan, survive a reload and load back', async () => {
  let page = await open();
  const first = () => within(page.getByLabelText('Post 1'));
  fireEvent.change(first().getByLabelText(/^Caption/), { target: { value: 'Shanghai\nat night' } });
  fireEvent.change(first().getByLabelText('Location'), { target: { value: 'Shanghai, China' } });
  fireEvent.click(first().getByText('4:5'));
  fireEvent.change(first().getByLabelText('Move photograph 1'), { target: { value: 'new' } });
  const made = await plan(page);
  expect(made.posts[0]).toMatchObject({ caption: 'Shanghai\nat night', location: 'Shanghai, China', frame: '4:5', output: { width: 1080, height: 1350 } });
  expect(made.posts[2].photos.map(photo => photo.file)).toEqual([all[0]]);

  page.unmount();
  page = await open();
  expect(await plan(page)).toEqual(made);

  fireEvent.click(page.getByText('Start over'));
  expect((await plan(page)).posts.length).toBe(2);
  fireEvent.click(page.getByText('Load a plan'));
  fireEvent.change(page.getByLabelText('Plan to load'), { target: { value: 'here you go ' + JSON.stringify(made) } });
  fireEvent.click(page.getByText('Load pasted plan'));
  expect(page.getByText('Plan loaded.')).toBeTruthy();
  expect(await plan(page)).toEqual(made);
});

test('deleting a post frees its photos and can be undone; bad plans change nothing', async () => {
  const page = await open();
  const before = await plan(page);
  fireEvent.click(within(page.getByLabelText('Post 1')).getByText('Delete'));
  expect(within(page.getByLabelText('Not used')).getAllByLabelText(/^Photograph/).length).toBe(before.posts[0].photos.length);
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
  fireEvent.change(within(page.getByLabelText('Post 2')).getByLabelText(/^Caption/), { target: { value: 'x'.repeat(2201) } });
  fireEvent.click(page.getByText('Copy plan'));
  expect(page.getByText(/caption for post 2 is over/)).toBeTruthy();
  expect(copied).toBeNull();
});
