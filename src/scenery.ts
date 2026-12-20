type Location = 'about' | 'projects' | 'mobile' | 'awards' | 'skills' | 'education' | 'contact'

// Fixed seed so the artwork and particle positions stay stable through resizes.
export function particles(count: number) {
  return Array.from(
    { length: count },
    (_, i) =>
      `<i style="left:${(11 + i * 41.39) % 100}%;top:${(i * 73.21 + 7) % 97}%;--lag:-${(i * 2.31).toFixed(2)}s;--pace:${(6 + ((i * 2.9) % 9)).toFixed(2)}s"></i>`,
  ).join('')
}

// Small silhouettes and highlights in each landscape. All motion is in the stylesheet.
const glint = '<b class="glint"></b>'
const streaks = Array.from({ length: 3 }, () => glint).join('')
const balloon = '<b class="aerostat"></b>'
const fish = [
  [1, 31, 23],
  [9, 39, 14],
  [25, 20, 21],
  [36, 51, 19],
  [53, 27, 26],
  [74, 35, 16],
  [68, 8, 15],
  [19, 5, 14],
  [52, 64, 14],
  [90, 16, 19],
]
  .map(
    ([x, y, size], i) =>
      `<svg viewBox="0 0 90 40" style="left:${x}%;top:${y}%;width:${size}%;--s:${1.5 + (i % 4) * 0.3}s;--lag:-${i * 0.36}s">
    <path d="M1 19Q11 8 29 9L46 2L43 10Q59 16 72 17V22L50 26L48 32L38 27Q15 31 1 19Z"/>
    <path class="fin" d="M67 17Q76 17 89 4L85 20L89 33Q76 22 67 22Z"/>
    <path d="M5 22Q28 28 51 24Q25 33 5 22" fill="#6eabbc" opacity=".45"/>
 </svg>`,
  )
  .join('')
const shimmer = `<svg class="waterlight" viewBox="0 0 320 75" preserveAspectRatio="none" fill="#d2f4ff">
  ${Array.from({ length: 42 }, (_, i) => {
    const y = 2 + i * 1.7,
      x = 125 + Math.sin(i * 12.1) * (30 + y * 1.42)
    return `<path opacity="${0.4 + (i % 6) * 0.1}" d="M${x.toFixed(0)} ${y.toFixed(1)}l${8 + (i % 9) * 4} 0 -${5 + (i % 7)} ${0.5 + (i % 4) * 0.27}Z"/>`
  }).join('')}</svg>`

const mist = '<b class="haze"></b><b class="haze"></b>'
const effects: Record<Location, string> = {
  about: balloon + balloon + mist,
  projects:
    '<b class="shafts"></b><div class="flurry">' +
    particles(12) +
    '</div><b class="frost"></b>' +
    streaks,
  mobile:
    '<i class="rays"></i><i class="rays"></i><div class="shoal">' + fish + '</div>' + particles(9),
  awards:
    '<b class="curtain"></b><b class="curtain"></b>' +
    particles(8) +
    streaks +
    '<b class="meteor"></b>',
  skills:
    '<b class="satellite">' +
    glint +
    '</b>' +
    particles(12) +
    '<b class="meteor"></b><b class="meteor"></b>',
  education: '<div class="cable"><b class="car"></b></div>' + mist + particles(18),
  contact:
    '<b class="beam"></b><b class="lamp"></b><b class="haze"></b>' +
    shimmer +
    shimmer +
    '<b class="wash"></b><b class="wash"></b>',
}
// Intrinsic sizes for the landscape WebPs and the optional 820px-wide phone crops.
const dimensions: Record<Location, [number, number, number?]> = {
  about: [1840, 924, 922],
  projects: [1840, 1227, 921],
  mobile: [1672, 941, 922],
  awards: [1672, 941, 922],
  skills: [1800, 1100],
  education: [1840, 1380, 921],
  contact: [1672, 941, 922],
}

export function scenery(place: Location) {
  const [width, height, phoneHeight] = dimensions[place]
  const path = '/scenery/' + place
  const portrait = !phoneHeight
    ? ''
    : `<source width="820" height="${phoneHeight}" media="(max-width:740px)" srcset="${path}-sm.webp">`
  return `<div class="backdrop view-${place}" aria-hidden="true"><div class="viewport">
   <div class="plate"><picture>${portrait}<img alt="" width="${width}" height="${height}" loading="lazy" decoding="async" src="${path}.webp"></picture>${effects[place]}</div>
  </div></div>`
}

export const mountainAir = `<div class="weather" aria-hidden="true">
 <b class="sunburst">${glint}</b><div class="plume">${mist}<b class="haze"></b></div>
 <div class="valley">${mist}<b class="haze"></b></div>
 <div class="spindrift">${particles(25)}</div>
</div>`
