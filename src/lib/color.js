/* Wavelength → visible colour. */

/** Standard approximation of the visible spectrum (380–780 nm) to sRGB. */
export function wavelengthToRgb(nm) {
  let r = 0;
  let g = 0;
  let b = 0;

  if (nm >= 380 && nm < 440) {
    r = -(nm - 440) / (440 - 380);
    b = 1;
  } else if (nm >= 440 && nm < 490) {
    g = (nm - 440) / (490 - 440);
    b = 1;
  } else if (nm >= 490 && nm < 510) {
    g = 1;
    b = -(nm - 510) / (510 - 490);
  } else if (nm >= 510 && nm < 580) {
    r = (nm - 510) / (580 - 510);
    g = 1;
  } else if (nm >= 580 && nm < 645) {
    r = 1;
    g = -(nm - 645) / (645 - 580);
  } else if (nm >= 645 && nm <= 780) {
    r = 1;
  }

  let factor = 0;
  if (nm >= 380 && nm < 420) factor = 0.3 + (0.7 * (nm - 380)) / (420 - 380);
  else if (nm >= 420 && nm < 700) factor = 1;
  else if (nm >= 700 && nm <= 780) factor = 0.3 + (0.7 * (780 - nm)) / (780 - 700);

  const gamma = 0.8;
  const convert = (c) => (c <= 0 ? 0 : Math.round(255 * (c * factor) ** gamma));
  return { r: convert(r), g: convert(g), b: convert(b) };
}

export function wavelengthToCss(nm) {
  const { r, g, b } = wavelengthToRgb(nm);
  return `rgb(${r}, ${g}, ${b})`;
}

export function visibleName(nm) {
  if (nm < 400) return 'ultraviolet';
  if (nm < 450) return 'violet';
  if (nm < 495) return 'blue';
  if (nm < 570) return 'green';
  if (nm < 590) return 'yellow';
  if (nm < 620) return 'orange';
  if (nm <= 700) return 'red';
  return 'infrared';
}
