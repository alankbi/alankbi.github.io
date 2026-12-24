// Lays photos out in blocks that fill the wall edge to edge without cropping or reordering.
// Within a block, photos sit side by side or stacked, e.g. a portrait beside two landscapes.
// The sequence is cut into blocks, and each block given a shape, so that every photo ends up
// as close as possible to the same area whichever way it was shot.

const MAX_BLOCK = 6;

// area: ideal photo area as a share of the wall's width squared. narrowest: minimum photo width
// as a share of the wall's width.
export function mosaicSettings(width) {
  if (width < 560) return { gapX: 16, gapY: 14, area: .38, narrowest: .4 };
  if (width < 900) return { gapX: 28, gapY: 20, area: .19, narrowest: .24 };
  return { gapX: 36, gapY: 22, area: .115, narrowest: .2 };
}

const square = number => number * number;
const sum = (items, value) => items.reduce((total, item) => total + value(item), 0);

// Every way to nest rows and columns around `count` photos in reading order.
// A shape is 1 for a photo, or { across, kids } for a row (across) or column of shapes.
const shapeCache = {};
function shapes(count, across) {
  const key = `${count}:${across}`;
  if (shapeCache[key]) return shapeCache[key];
  const split = (total, largest) => {
    if (!total) return [[]];
    const results = [];
    for (let size = 1; size <= Math.min(total, largest); size += 1) {
      const heads = size === 1 ? [1] : shapes(size, !across);
      split(total - size, largest).forEach(rest => heads.forEach(head => results.push([head, ...rest])));
    }
    return results;
  };
  shapeCache[key] = split(count, count - 1).map(kids => ({ across, kids }));
  return shapeCache[key];
}

// With captions and gaps included, any shape's height is a straight line in its width:
// height = slope * width + base. That is what lets a block line up exactly without cropping.
function measure(shape, nextRatio, caption, settings) {
  if (shape === 1) return { slope: 1 / nextRatio(), base: caption };
  const kids = shape.kids.map(kid => measure(kid, nextRatio, caption, settings));
  const { across } = shape;
  if (!across) {
    return { across, kids, slope: sum(kids, kid => kid.slope), base: sum(kids, kid => kid.base) + settings.gapY * (kids.length - 1) };
  }
  const slope = 1 / sum(kids, kid => 1 / kid.slope);
  return { across, kids, slope, base: slope * (sum(kids, kid => kid.base / kid.slope) - settings.gapX * (kids.length - 1)) };
}

function place(node, left, top, width, caption, settings, boxes) {
  const height = node.slope * width + node.base;
  if (!node.kids) {
    boxes.push({ left, top, width, height: height - caption });
    return boxes;
  }
  let x = left;
  let y = top;
  node.kids.forEach(kid => {
    const kidWidth = node.across ? (height - kid.base) / kid.slope : width;
    place(kid, x, y, kidWidth, caption, settings, boxes);
    if (node.across) x += kidWidth + settings.gapX;
    else y += kid.slope * width + kid.base + settings.gapY;
  });
  return boxes;
}

function bestBlock(ratios, width, caption, settings, previousShape) {
  let best = null;
  const options = ratios.length === 1 ? [1] : shapes(ratios.length, true);
  options.forEach((shape, id) => {
    let next = 0;
    const node = measure(shape, () => ratios[next++], caption, settings);
    const boxes = place(node, 0, 0, width, caption, settings, []);
    if (boxes.some(box => !(box.width >= width * settings.narrowest) || !(box.height > 0))) return;
    let cost = sum(boxes, box => square(Math.log(box.width * box.height / (square(width) * settings.area))));
    if (shape !== 1) {
      // Side-by-side stacks read down each column, so prefer groups that read left to right.
      const stacks = shape.kids.filter(kid => kid !== 1).length;
      cost += .12 * ratios.length * Math.max(0, stacks - 1);
      // Avoid the same shape twice in a row.
      if (previousShape === `${ratios.length}:${id}`) cost += .05 * ratios.length;
    }
    if (!best || cost < best.cost) {
      best = { cost, shape: `${ratios.length}:${id}`, boxes, height: node.slope * width + node.base };
    }
  });
  return best;
}

// ratios: width / height per photo. caption: height of the text under each photo, in px.
// Returns a box per photo (excluding its caption) and the height of the whole wall.
export default function mosaicLayout(ratios, width, caption = 0) {
  if (!ratios.length || !(width > 0)) return { boxes: [], height: 0 };
  const settings = mosaicSettings(width);
  // best[n] is the cheapest arrangement found for the first n photos.
  const best = [{ cost: 0, blocks: [] }];
  for (let end = 1; end <= ratios.length; end += 1) {
    for (let start = Math.max(0, end - MAX_BLOCK); start < end; start += 1) {
      const before = best[start];
      const last = before.blocks[before.blocks.length - 1];
      const block = bestBlock(ratios.slice(start, end), width, caption, settings, last && last.shape);
      if (block && (!best[end] || before.cost + block.cost < best[end].cost)) {
        best[end] = { cost: before.cost + block.cost, blocks: [...before.blocks, block] };
      }
    }
  }
  const boxes = [];
  let top = 0;
  best[ratios.length].blocks.forEach(block => {
    block.boxes.forEach(box => boxes.push({ ...box, top: box.top + top }));
    top += block.height + settings.gapY;
  });
  return { boxes, height: top - settings.gapY };
}
