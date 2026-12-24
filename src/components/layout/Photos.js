import React, { useEffect } from 'react';
import PhotoItem, { captionHeight } from '../view/PhotoItem';
import PhotoCollections from '../../data/PhotoCollections';
import Mosaic from '../photos/Mosaic';
import { getPhotoRatio } from '../../util/PhotoActions';
import { IndexShell } from '../photos/PhotoStyles';

const collectionUrls = Object.keys(PhotoCollections);
const coverRatios = Object.values(PhotoCollections)
  .map(({ content, imageFolder }) => getPhotoRatio(content[0], imageFolder, true));

export default function Photos() {
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return (
    <IndexShell>
      <Mosaic ratios={coverRatios} caption={captionHeight}>
        {(index, box) => <PhotoItem collectionUrl={collectionUrls[index]} index={index} box={box} />}
      </Mosaic>
    </IndexShell>
  );
}
