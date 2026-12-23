// Every integer cell starts at (37x + 57y) mod 256. Store all four
// corners together so the CPU and GPU can use the same interpolation.
const values = Float64Array.from({ length: 256 }, (_, i) =>
  (i * i * 17 + i * 131) % 1021 / 1021);

export const corners = new Float64Array(256 * 4);
for (let i = 0; i < 256; i++) {
  corners[i * 4] = values[i];
  corners[i * 4 + 1] = values[(i + 37) & 255];
  corners[i * 4 + 2] = values[(i + 57) & 255];
  corners[i * 4 + 3] = values[(i + 94) & 255];
}
