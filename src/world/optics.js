// Rainbow eligibility is evaluated once per shared world sample, independently
// of a visitor's viewport. Refraction itself remains an angular shader cone.
// https://cloudatlas.wmo.int/en/primary-rainbow.html
// https://www.nesdis.noaa.gov/about/k-12-education/optical-phenomena/what-causes-rainbow
const SEA_LEVEL = .205;
const clamp = value => Math.max(0, Math.min(1, value));
const smooth = (a, b, value) => {
  const x = clamp((value - a) / (b - a));
  return x * x * (3 - 2 * x);
};

export function rainbowConditions(world, cloudAt) {
  const [right, forward, up, focal] = world.solarView;
  const altitude = world.altitude;
  // Only current airborne rain qualifies. A wet roof, dew, humidity or a
  // historical shower cannot supply coloured rays from an empty patch of sky.
  const localDrops = smooth(.002, .12, world.rain);
  const remoteDrops = clamp(world.climate[0]);
  const drops = Math.max(localDrops, remoteDrops);
  const contrast = clamp(.35 + world.coverage * .45 + remoteDrops * .20);
  const behind = smooth(0, .11, -forward);
  const height = smooth(.010, .060, altitude)
    * (1 - smooth(.69, 42 * Math.PI / 180, altitude));
  const eligible = behind * height * smooth(0, .004, drops);
  let sunlight = 0;
  if (eligible > 0) {
    // Extend the same advected cloud field into a fixed rear-facing view.
    // A half-turn reverses right and forward, never up. This canonical view
    // has no screen aspect, so resizing cannot reveal or hide the source.
    // Its fixed cell offset gives the unseen hemisphere its own cloud gaps.
    const rearWorld = { ...world,
      cloudOffset: [world.cloudOffset[0] + 83, world.cloudOffset[1] + 47] };
    const depth = Math.max(.11, -forward);
    const x = .5 - focal * right / depth;
    const y = SEA_LEVEL + focal * up / depth;
    const aperture = Math.max(.0025, focal * .010 / depth);
    // A small finite source averages the disc and its near edge. An opaque
    // sunward cloud extinguishes the bow; mean sky coverage alone cannot.
    let cloud = cloudAt(x, y, 1, rearWorld) * 4;
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      cloud += cloudAt(x + dx * aperture, y + dy * aperture, 1, rearWorld);
    }
    const apertureLight = 1 - smooth(.10, .90, cloud / 8);
    const extinction = Math.exp(-world.fog * 2.2 / Math.max(.25, up));
    sunlight = apertureLight * extinction * (1 - clamp(world.eclipse?.obscuration ?? 0));
  }
  return { strength: eligible * sunlight, sunlight, localDrops, remoteDrops, contrast,
    uniform: [sunlight, localDrops, remoteDrops, contrast] };
}
