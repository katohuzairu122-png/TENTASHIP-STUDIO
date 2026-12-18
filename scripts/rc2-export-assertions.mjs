import assert from 'node:assert/strict';

// Executed in the browser so XML syntax, entities and SVG namespaces are interpreted
// by a real XML parser. Keep each text element separate; never concatenate layers.
export function inspectSvg(svg) {
  const xml = new DOMParser().parseFromString(svg, 'image/svg+xml');
  const root = xml.documentElement;
  if (xml.getElementsByTagName('parsererror').length || root.localName !== 'svg' || root.namespaceURI !== 'http://www.w3.org/2000/svg') throw Error('Invalid SVG document');
  const text = Array.from(root.getElementsByTagNameNS(root.namespaceURI, 'text'), element => {
    const spans = Array.from(element.children).filter(child => child.localName === 'tspan' && child.namespaceURI === root.namespaceURI);
    return spans.length ? spans.map(span => span.textContent ?? '') : [element.textContent ?? ''];
  });
  return {width:Number(root.getAttribute('width')), height:Number(root.getAttribute('height')), text};
}
const normalize = text => text.replace(/\s+/gu, ' ').trim();
export function assertSvgContent(info, headline) {
  assert.ok(Number.isSafeInteger(info.width) && info.width > 0 && Number.isSafeInteger(info.height) && info.height > 0, 'Invalid SVG export dimensions');
  const layers = info.text.map(lines => normalize(lines.join(' ')));
  assert.ok(layers.includes(normalize(headline)), `Expected complete headline within one SVG text element; actual layers: ${JSON.stringify(layers)}`);
  assert.ok(layers.includes('LOCAL CONCEPT · NOT APPROVED FOR PUBLICATION'), 'Required concept watermark missing');
}
export function assertPngContent(bytes, size) {
  assert.ok(bytes.length > 33, 'PNG download is incomplete');
  assert.deepEqual([...bytes.subarray(0,8)],[137,80,78,71,13,10,26,10]);
  assert.equal(bytes.readUInt32BE(8),13,'Invalid PNG IHDR size');
  assert.equal(bytes.toString('ascii',12,16),'IHDR');
  assert.equal(bytes.readUInt32BE(16),size.width,'PNG width differs from SVG');
  assert.equal(bytes.readUInt32BE(20),size.height,'PNG height differs from SVG');
}
