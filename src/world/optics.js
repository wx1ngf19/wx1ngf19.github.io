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
  const height = smooth(.010, .060, altitude)
    * (1 - smooth(.69, 42 * Math.PI / 180, altitude));
  // The angular cone determines which pixels face away from the sun. A wide
  // panorama can see a side arc even as the source passes the camera's side.
  const eligible = height * smooth(0, .004, drops);
  let sunlight = 0;
  if (eligible > 0) {
    // Canonical panoramas have no viewport aspect. The front cloud field
    // extends through the visible periphery; blend into the unseen rear field
    // only beyond that panorama. A half-turn preserves the up axis.
    const frontWeight = smooth(-.90, -.80, forward);
    let apertureLight = 0;
    for (const side of [-1, 1]) {
      const weight = side === 1 ? frontWeight : 1 - frontWeight;
      if (weight <= 0) continue;
      const sourceWorld = side === 1 ? world : { ...world,
        cloudOffset: [world.cloudOffset[0] + 83, world.cloudOffset[1] + 47] };
      const scale = 2 * focal / Math.max(.001, 1 + side * forward);
      const x = .5 + side * right * scale;
      const y = SEA_LEVEL + up * scale;
      const aperture = Math.max(.0025, scale * .010);
      // Average the finite disc and its near edge, rather than mean coverage.
      let cloud = cloudAt(x, y, 1, sourceWorld) * 4;
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        cloud += cloudAt(x + dx * aperture, y + dy * aperture, 1, sourceWorld);
      }
      apertureLight += weight * (1 - smooth(.10, .90, cloud / 8));
    }
    const extinction = Math.exp(-world.fog * 2.2 / Math.max(.25, up));
    sunlight = apertureLight * extinction * (1 - clamp(world.eclipse?.obscuration ?? 0));
  }
  return { strength: eligible * sunlight, sunlight, localDrops, remoteDrops, contrast,
    uniform: [sunlight, localDrops, remoteDrops, contrast] };
}
