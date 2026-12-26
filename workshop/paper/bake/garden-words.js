/* The part of garden.data.json that is thought up and not measured: places, paints, rules. Called by garden-numbers.js */
module.exports = ({ rings, hills, bank, tufts, outlines, stars, shade, G }) => ({
  about: 'Parcel garden. Outlines: flat lists x, y in tenths of a unit of the approved picture (840 wide). things/garden-2.js is the plain canvas code that draws with them (GARDENGAME(data, light)); the paints of the hours are those of light.data.json, hours',
  // how large a unit is, and where everything stands. narrow counts up to 430 px, wide from 730 px on, in between is between. x = share of the width + units
  place: { units: [585, 840], from: [430, 730], top: 0.03, foot: 4, water: 0.022, house: [0.14, 0.108],
    narrow: { hedge: [1, -90], alder: [1, 8], pine: [1, -98], oak: [1, -40], poplars: [0.2, 54], willow: [0, 22], house: [0.2, 0], sedge: [0, 9], blade: [0.5, 30], thistle: [0.5, 112], reedgrass: [1, -9] },
    wide: { hedge: [0.5, 150], alder: [1, -28], pine: [0.5, 220], oak: [1, -106], poplars: [0.2, 104], willow: [0, 50], house: [0.2, 8], sedge: [0.2, -40], blade: [0.5, 37], thistle: [0.5, 123], reedgrass: [1, -26] } },
  order: ['sky', 'rings', 'moon', 'dusk or morning', 'hills', 'hedge', 'alder', 'pine', 'oak', 'poplars', 'willow', 'bank', 'tufts', 'house', 'door', 'win.1', 'win.2'],
  tiles: G.TILES, rings, reach: 500, hills, bank, tufts, outlines,
  house: { win: G.WIN.map(w => w.flatMap(p => [Math.round(p[0] * 10), Math.round(p[1] * 10)])), sill: [[-22, -6.8], [-6.4, -7.4]], rise: 11, chimney: [15, -65], stack: [10, -65, 20, -48], door: [8.6, 0], lamp: [34, -13], box: [-40, -65, 48, 0], on: { dawn: 0, noon: 0, dusk: 1, night: 1 } },
  stars: { shapes: stars, paint: '#efdfae', sizes: [1, 1.7, 2.6] },
  clouds: { paint: { dawn: '#d3dac6', noon: '#ffffff', dusk: '#5a7a82', night: '#304c56' }, rain: '#8fa3a3', shadow: { paint: '#0b3440', a: 0.16, line: shade } },
});
