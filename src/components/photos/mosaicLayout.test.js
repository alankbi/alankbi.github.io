import mosaicLayout, { mosaicSettings } from './mosaicLayout';
import PhotoCollections from '../../data/PhotoCollections';
import photoSizes from '../../data/photoSizes.json';
import { getPhotoRatio } from '../../util/PhotoActions';

const caption = 29;
const widths = [288, 351, 559, 560, 656, 899, 900, 1152, 1440];
const walls = Object.values(PhotoCollections).map(({ title, content, imageFolder }) =>
  [title, content.map(name => getPhotoRatio(name, imageFolder))]);
walls.push(['Covers', Object.values(PhotoCollections).map(({ content, imageFolder }) => getPhotoRatio(content[0], imageFolder, true))]);
walls.push(['One portrait', [2 / 3]], ['Panorama among portraits', [2 / 3, 3, 2 / 3, 2 / 3]], ['All landscape', Array(8).fill(1.5)]);

test('every photo has a recorded size (if this fails, run: npm run photo-sizes)', () => {
  const missing = [];
  Object.values(PhotoCollections).forEach(({ content, imageFolder }) => content.forEach(name => {
    if (!photoSizes[`${imageFolder}/${name}`]) missing.push(`${imageFolder}/${name}`);
  }));
  expect(missing).toEqual([]);
});

test.each(walls)('%s: uncropped, no overlaps, flush to both edges', (name, ratios) => {
  widths.forEach(width => {
    const { gapX, gapY } = mosaicSettings(width);
    const { boxes, height } = mosaicLayout(ratios, width, caption);
    expect(boxes.length).toBe(ratios.length);
    boxes.forEach((box, index) => {
      expect(box.width / box.height).toBeCloseTo(ratios[index], 5);
      expect(box.left).toBeGreaterThan(-.01);
      expect(box.left + box.width).toBeLessThan(width + .01);
      expect(box.top + box.height + caption).toBeLessThan(height + .01);
      boxes.slice(index + 1).forEach(other => {
        const apartX = Math.max(other.left - box.left - box.width, box.left - other.left - other.width);
        const apartY = Math.max(other.top - box.top - box.height - caption, box.top - other.top - other.height - caption);
        expect(apartX > gapX - .01 || apartY > gapY - .01).toBe(true);
      });
    });
    // Photos, captions and gaps account for the whole wall: nothing is left empty.
    expect(Math.max(...boxes.map(box => box.left + box.width))).toBeCloseTo(width, 3);
    expect(Math.max(...boxes.map(box => box.top + box.height + caption))).toBeCloseTo(height, 3);
  });
});

test('two landscapes can stack beside portraits', () => {
  const { boxes } = mosaicLayout([2 / 3, 3 / 2, 3 / 2, 2 / 3], 1152, caption);
  expect(boxes[1].left).toBeCloseTo(boxes[2].left);
  expect(boxes[0].top).toBeCloseTo(boxes[3].top);
  expect(boxes[2].top + boxes[2].height).toBeCloseTo(boxes[0].top + boxes[0].height);
});

test('phones pair portraits and give landscapes the full width', () => {
  const { boxes } = mosaicLayout([3 / 2, 3 / 4, 3 / 4], 351, caption);
  expect(boxes[0].width).toBeCloseTo(351);
  expect(boxes[1].top).toBeCloseTo(boxes[2].top);
});

test('nothing to lay out before the wall is measured', () => {
  expect(mosaicLayout([1], 0)).toEqual({ boxes: [], height: 0 });
  expect(mosaicLayout([], 800)).toEqual({ boxes: [], height: 0 });
});
