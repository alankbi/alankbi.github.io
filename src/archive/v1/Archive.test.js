import React from 'react';
import { fireEvent, render, wait } from '@testing-library/react';
import { MemoryRouter, Route } from 'react-router-dom';
import Theme from '../../Theme';
import projects from '../../data/Projects';
import collections from '../../data/PhotoCollections';
import Archive from './Archive';
import * as routes from './routes';

jest.mock('../../util/PhotoMetadata', () => ({ readPhotoMetadata: () => Promise.resolve('') }));
window.scrollTo = jest.fn();

function open(path) {
  return render(
    <Theme><MemoryRouter initialEntries={[path]}>
      <Route path={routes.home} component={Archive} />
    </MemoryRouter></Theme>
  );
}

test('the archived index links every current project to its archived detail page', () => {
  const { container } = open(routes.home);
  const links = Array.from(container.querySelectorAll('main a'));
  expect(links.map(a => a.pathname)).toEqual(Object.keys(projects).map(routes.projectPath));
});

test('photo navigation stays in the archive and uses the shared collection order', async () => {
  const { container, getByText, getByLabelText, getByAltText } = open(routes.home);
  fireEvent.click(getByText('Photos'));
  await wait(() => expect(getByText('Photo Collections')).toBeTruthy());
  const links = Array.from(container.querySelectorAll('main a'));
  expect(links.map(a => a.pathname)).toEqual(Object.keys(collections).map(routes.collectionPath));
  const collection = Object.values(collections)[0];
  fireEvent.click(links[0]);
  await wait(() => expect(getByLabelText('Start collection')).toBeTruthy());
  fireEvent.click(getByLabelText('Start collection'));
  await wait(() => expect(getByAltText(collection.title + ', photograph 1').src).toContain(collection.content[0]));
  fireEvent.click(getByLabelText('Previous slide'));
  await wait(() => expect(getByText(collection.subtitle)).toBeTruthy());
  fireEvent.click(getByText('ALAN BI'));
  await wait(() => expect(container.querySelector('.home-page')).toBeTruthy());
});

test.each(['/v1/missing', '/v1/projects/missing', '/v1/photos/missing'])(
  '%s returns to the archived homepage', async path => {
    const { container } = open(path);
    const link = container.querySelector('main a');
    expect(link.pathname).toBe(routes.home);
    fireEvent.click(link);
    await wait(() => expect(container.querySelector('.home-page')).toBeTruthy());
  }
);
