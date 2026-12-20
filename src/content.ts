import { scenery, mountainAir } from './scenery'
import { icon, brand, external, gh, linkedin } from './icons'
import { renderProjects } from './projects'
import { system } from './system'
import { prints, row, signature, word } from './headings'
export const email = 'thuyavan855@gmail.com'
const resume = `<a href="/Thuyavan_Resume.pdf" download>Resume ${icon('Download')}</a>`
// Browsers without an inline PDF viewer otherwise download the file on navigation.
const previewUrl = navigator.pdfViewerEnabled
  ? '/Thuyavan_Resume.pdf#toolbar=0&amp;view=FitH'
  : '/Thuyavan_Resume-preview.png'
const heroResume = `<span class="resume-actions">${resume}
  <a class="resume-preview" href="${previewUrl}" target="_blank" rel="noopener noreferrer"
    aria-label="Preview resume in a new tab" title="Preview resume">${icon('Eye')}</a>
</span>`
const socials = `${external(gh, brand('github') + 'GitHub')}${external(linkedin, brand('linkedin') + 'LinkedIn')}`
const mark = '<img alt="" width="32" height="32" src="/favicon.svg">'
export const chapters = [
  ['hero', 'Home', '/chapters/hero.webp'],
  ['about', 'About', '/chapters/about.webp'],
  ['experience', 'Experience', '/chapters/career.webp'],
  ['projects', 'Projects', '/chapters/projects.webp'],
  ['achievements', 'Recognition', '/chapters/awards.webp'],
  ['skills', 'Skills', '/chapters/system.webp'],
  ['education', 'Education', '/chapters/school.webp'],
  ['contact', 'Contact', '/chapters/end.webp'],
]
const num = (i: number) => `0${i + 1}`
const header = (n: number, title: string) => `<p class="kicker">${num(n)} &nbsp; / &nbsp; ${title}</p>`
const controls = `<div class="motion-controls"><button class="pause">${icon('Pause')} Pause motion</button><button class="replay">${icon('RotateCcw')} Replay intro</button></div>`
const nav = `<a class="skip" href="#about">Skip to content</a>
<header class="mast"><a class="wordmark" href="#hero" aria-label="Thuyavan M home">${mark}</a>
<div class="quick">${[1, 2, 3, 4, 5].map((i) => `<a href="#${chapters[i][0]}">${chapters[i][1]}</a>`).join('')}</div>
<a href="#contact" class="talk">Let's talk ${icon('ArrowUpRight')}</a>
<button class="menu" aria-label="Menu" aria-controls="index" aria-expanded="false"><i></i></button><span class="meter"></span></header>
<dialog id="index" aria-label="Chapter index">
<div class="bar"><span class="kicker">Beyond Dimensions</span><button class="close">Close ${icon('X')}</button></div>
<nav>${chapters.map(([id, label], i) => `<a href="#${id}"><span><small>${num(i)}</small>${label} ${icon('ArrowUpRight')}</span></a>`).join('')}</nav>
<aside><div class="peek"></div><div class="links">${resume}${socials}</div></aside>${controls}</dialog>
<dialog id="detail" aria-labelledby="detail-title"><div class="bar"><span class="kicker"></span><button class="close">Close ${icon('X')}</button></div><div class="body"></div></dialog>`

const landscape = (extra: string) => `<picture class="${extra}" aria-hidden="true">
<source media="(max-width:740px)" srcset="/summit-sm.webp"><img src="/summit.webp" alt="" fetchpriority="high" width="1672" height="941"></picture>`
const flock = `<svg aria-hidden="true" class="flock" viewBox="0 0 300 145">${[
  [25, 90, 1],
  [135, 55, 0.75],
  [208, 21, 0.48],
  [81, 57, 0.56],
  [249, 59, 0.36],
  [168, 95, 0.47],
]
  .map(
    ([x, y, s], i) =>
      `<g transform="translate(${x} ${y}) scale(${s}) rotate(${i % 2 ? 6 : -10})" style="--lag:-${i * 0.86}s;--cycle:${(4.5 + i * 0.29).toFixed(2)}s">
      <g class="glider">
       <path class="port" d="M1 0 Q-9 -9 -26 -5 Q-13 -4 -7 0 L0 3Z"/>
       <path class="starboard" d="M-1 0 Q8 -9 26 -6 Q12 -4 7 0 L0 3Z"/>
       <path d="M-2 1 Q0 -5 2 1 L1 4 -1 4Z"/>
      </g></g>`,
  )
  .join('')}</svg>`
const home = `<section id="hero"><div class="opening">
<div class="landscape">${landscape('horizon')}
<div class="cirrus" aria-hidden="true"><b class="haze"></b><b class="haze"></b></div>
<div class="summit-title"><h1 aria-label="Thuyavan M">${[...'THUYAVAN M'].map((c) => `<span aria-hidden="true">${c === ' ' ? '&nbsp;' : c}</span>`).join('')}</h1></div>
${landscape('ridge')}${mountainAir}${flock}
</div>
<div class="lower"><div class="role"><div class="availability"><i></i>Available for internships</div>
<p><span>Full-Stack</span> <span>&amp; Mobile</span><br><span>Application</span> <em>Developer.</em></p>
<span>Building intelligent software, scalable web systems and cross-platform mobile experiences.</span></div>
<a class="work magnet" href="#projects">Selected work <i>${icon('ArrowDownRight')}</i></a></div>
<div class="baseline"><div class="links">${socials}${heroResume}</div><a class="scroll" href="#about" aria-label="Scroll to About">${icon('ArrowDown')}</a><span class="meta">Sholinghur, India <time></time></span></div>
</div></section>`
const about = `<section id="about" class="paper pad">
${scenery('about')}<div class="ghost" aria-hidden="true">${['Build. Engineer.', 'Explore. Innovate.'].map((text) => `<div><span>${text} &nbsp; </span><span>${text} &nbsp; </span></div>`).join('')}</div>
${header(1, 'About me')}
<h2>${row('I’m Thuyavan M.')} ${row('I build for the <em>web</em>')} ${row('and <em>mobile.</em>')}</h2>
<div class="identity"><p>I’m a Computer Science and Engineering undergraduate in Tamil Nadu. I build React interfaces, REST APIs and databases, and develop mobile apps with React Native and Flutter.</p>
<p>My projects range from detecting AI-generated text to preventing double bookings on bus routes. I test the security of my applications and look for ways to make them faster.</p></div>
<div class="numbers">${[
  ['03', 'Internships', '#experience'],
  ['7+', 'Hackathons', '#achievements'],
  ['5+', 'Inter-college events', '#award/events'],
  ['48', 'Public repositories', gh],
]
  .map(
    ([value, name, href]) =>
      `<a href="${href}"><strong>${value}</strong>${name}${icon('ArrowUpRight')}</a>`,
  )
  .join('')}</div>
</section>`
const jobs = [
  {
    company: 'ElevanceSkills',
    role: 'React Native Full-Stack Developer Intern',
    date: 'December 2026 – Present',
    lead: 'I’m building VELORA, a mobile fashion store with a personalized shopping experience.',
    work: [
      'The app tracks product activity and adapts its theme to each shopper.',
      'I’m connecting the cart and checkout to Express and testing payments with Razorpay.',
    ],
    stack: [
      ['React Native', 'reactnative'],
      ['Expo', 'expo'],
      ['TypeScript', 'typescript'],
      ['Node.js', 'nodejs'],
      ['Express', 'express'],
      ['MongoDB Atlas', 'mongodb'],
    ],
  },
  {
    company: 'Approtech',
    role: 'Secure Web Application Intern',
    date: 'June – July 2026',
    lead: 'I assessed two client environments in Tambaram and wrote remediation steps for each security finding.',
    work: [
      'Mapped authentication flaws, exposed ports and cross-site scripting to the OWASP Top 10.',
      'Applied JWT authentication and HTTPS to my own MERN projects.',
    ],
    stack: [['Burp Suite', 'burpsuite'], ['OWASP ZAP', 'zap'], ['Nmap'], ['JWT', 'jsonwebtoken']],
  },
  {
    company: 'IVW Private Limited',
    role: 'Full-Stack Developer Intern',
    date: 'July 2025',
    lead: 'I built three React modules for a real-time attendance dashboard in Chennai.',
    work: [
      'Integrated seven REST endpoints with MySQL and validated requests and responses.',
      'Worked in a four-engineer team through Agile sprints and Git reviews.',
    ],
    stack: [
      ['React', 'react'],
      ['Node.js', 'nodejs'],
      ['Express', 'express'],
      ['MySQL', 'mysql'],
      ['Git', 'git'],
    ],
  },
]

const skyline = `<div class="backdrop view-city" aria-hidden="true"><div class="viewport"><div class="plate"><picture>
<source media="(max-width:740px)" srcset="/scenery/city-sm.webp"><img src="/scenery/city.webp" alt="" loading="lazy" decoding="async" width="2172" height="724"></picture>
<b class="haze"></b><b class="flight"></b><b class="beacon"></b><b class="harbour"></b></div></div></div>`
const studio = `<div class="velora-scene">
<div class="store-word" aria-hidden="true">VELORA</div>
${['product', 'categories', 'mobile'].map((id, i) => `<div class="phone"><img alt="VELORA ${['product', 'categories', 'storefront'][i]}" src="/work/${id}.webp" loading="lazy" decoding="async" width="390" height="844"></div>`).join('')}</div>`
const checks = `<div class="lock"><img src="/security.webp" loading="lazy" decoding="async" alt="A crystal padlock suspended above water" width="1254" height="1254"><b class="echo"></b><b class="echo"></b><b class="signal"></b></div>`
const flow = `<div class="clock-studio" aria-hidden="true">
<div class="timepiece">
<svg viewBox="0 0 400 400"><circle cx="200" cy="200" r="193"/><circle cx="200" cy="200" r="176"/>
${Array.from({ length: 60 }, (_, i) => `<path d="M200 25v${i % 5 ? 8 : 20}" stroke-width="${i % 5 ? 1 : 3}" transform="rotate(${i * 6} 200 200)"/>`).join('')}
<circle cx="200" cy="200" r="133" stroke-dasharray="1 6"/>
<path class="hour" d="M200 200L129 148" stroke-width="9"/><path class="minute" d="M200 200L286 116" stroke-width="6"/>
<path class="second" d="M200 232V46" stroke-width="2"/><circle cx="200" cy="200" r="7" fill="currentColor"/></svg>
<div>IVW</div></div>
<div class="data-route">${[
  ['React', 'react'],
  ['REST API', 'nodejs'],
  ['MySQL', 'mysql'],
]
  .map(([label, id]) => `<span>${brand(id)}${label}</span>`)
  .join('<b></b>')}</div></div>`
const career = `<section id="experience">
<header class="experience-head pad scene-heading">${skyline}${header(2, 'Internships')}<h2>${word('Work')} <em>${word('experience.', 'outline')}</em></h2></header>
<div class="roles"><div class="reel" role="group" aria-label="Internships">${jobs.map(({ company }, i) => `<a href="#role-${i + 1}"><small class="meta">${num(i)}</small>${company.split(' ')[0]}</a>`).join('')}</div>
${jobs
  .map(
    (
      { company, role, date, lead, work, stack },
      i,
    ) => `<article id="role-${i + 1}" class="job job${i}"><div class="take">
<div class="set">${[studio, checks, flow][i]}</div>
<div class="credit"><p class="kicker">${date}</p>
<h3>${company.replace(' Private Limited', ' <em>Private Limited</em>')}</h3>
<h4>${role}</h4>
<p>${lead}</p>
<ul class="contributions">${work.map((item) => `<li>${item}</li>`).join('')}</ul>
<ul class="stack-list" aria-label="Technologies">${stack.map(([name, id]) => `<li>${id ? brand(id) : ''}${name}</li>`).join('')}</ul>
${i === 0 ? `<a class="under" href="#project/velora">View VELORA ${icon('ArrowUpRight')}</a>` : i === 1 ? '<div class="metric"><b>8+</b> findings <b>02</b> environments</div>' : '<small class="meta">Certificate IVWSWE2507002 · July 8–23</small>'}</div>
</div></article>`,
  )
  .join('')}</div></section>`
const certs =
  'AI-Powered Full Stack Development (HiFill) · Prompt Engineering · DSA 21-Day Challenge · Big Data &amp; Scala · C Programming'
export const awards = [
  [
    'odoo',
    'Finalist',
    'Odoo × NMIT Hackathon',
    'Bangalore · October 2026',
    'I competed solo and reached the final in a field of over 7,000 participants. Dayflow HRMS was my Odoo hackathon project. The certificate below records my participation on October 10–11.',
  ],
  [
    'kings',
    '1st',
    'Kings Engineering College',
    'Project Expo · March 2026',
    'My Fake Content Detection System won first prize among more than 20 teams on March 27, 2026.',
  ],
  [
    'saveetha',
    '2nd',
    'Saveetha Engineering College',
    'Hackathon · Team leader',
    'I led the team that earned second prize at Saveetha Engineering College’s hackathon.',
  ],
  [
    'events',
    '5+',
    'Inter-college technical events',
    'Competitions & symposiums',
    'I participated in events including ByteBlaze, QUANT-A-THON ’26, HackWithChennai, Hustlehack 2.0 and SRM Hackathon.',
  ],
  ['certs', '05', 'Certifications', 'Software engineering & AI', certs],
  [
    'hacks',
    '7+',
    'Hackathons',
    'Participation & leadership',
    'I participated in seven or more hackathons and led teams in at least five. Highlights include the finals at Odoo × NMIT and second place at Saveetha Engineering College.',
  ],
]

type EventPhoto = [src: string, alt: string, width: number, height: number]
const eventMedia: EventPhoto[][] = [
  [
    ['event', 'At the Odoo hackathon', 680, 910],
    ['venue', 'Event venue', 680, 1209],
    ['badge', 'Event pass', 680, 1209],
    ['odoo', 'Odoo participation certificate', 1320, 934],
  ],
  [
    ['kings', 'Project Expo awards ceremony at Kings Engineering College', 1599, 899],
    ['kings-prize', 'First prize trophies and certificates from Kings', 1599, 899],
  ],
  [['saveetha', 'Second prize ceremony at Saveetha Engineering College', 1280, 720]],
]
function eventImage([src, alt, width, height]: EventPhoto) {
  return `<img width="${width}" height="${height}" loading="lazy" decoding="async" src="/work/${src}.webp" alt="${alt}">`
}
export function awardDetail(a: string[]) {
  const [id, stat, title, category, text] = a
  const photos = eventMedia[awards.indexOf(a)] || []
  return `<article class="record"><p class="kicker">${category}</p><strong>${stat}</strong><h2 id="detail-title">${title}</h2><p>${text}</p>${id === 'odoo' ? eventImage(photos[3]) + `<div>${photos.slice(0, 3).map(eventImage).join('')}</div>` : photos.map(eventImage).join('')}</article>`
}
const award = (i: number) => {
  const [id, stat, title, category] = awards[i]
  return `<button data-award="${id}"><strong>${stat}</strong><span>${title} ${icon('ArrowUpRight')}</span><small class="meta">${category}</small></button>`
}
const laurel = `<svg class="laurel" viewBox="0 0 49 81" aria-hidden="true" fill="currentColor"><path d="M46 79Q-7 49 25 6" stroke="currentColor" stroke-width="1.3" fill="none"/>
${[
  [20, 14, 27],
  [15, 23, 14],
  [12, 34, -1],
  [13, 45, -15],
  [17, 56, -33],
  [24, 66, -47],
  [34, 74, -61],
]
  .map(
    ([x, y, r]) =>
      `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0Q-10 -3 -9 -15Q-2 -12 0 0 M0 0Q1 -9 11 -13Q10 -4 0 0"/></g>`,
  )
  .join('')}</svg>`
const eventLabels = [
  ['Hackathon', 'Venue', 'Pass', 'Certificate'],
  ['Ceremony', 'Trophies'],
  ['Ceremony'],
]
function exhibit(i: number) {
  const [id, stat, title, category] = awards[i]
  const photos = eventMedia[i]
  return `<article class="exhibit prize-${i}">
  <div class="archive">
    <button class="photos" data-award="${id}" aria-label="Enlarge ${title} photos">
      ${photos.map(([file, alt, width, height], j) => `<img loading="lazy" decoding="async" width="${width}" height="${height}" ${j === 0 ? 'src' : 'data-src'}="/work/${file}${width > 1100 ? '-preview' : ''}.webp" alt="${alt}" class="${j === 0 ? 'on' : ''}" aria-hidden="${j !== 0}">`).join('')}
      <span class="enlarge">${icon('Maximize2')}</span>
    </button>
    ${photos.length > 1 ? `<div class="proofs" role="group" aria-label="${title} photos">${eventLabels[i].map((label, n) => `<button type="button" data-proof="${n}" aria-pressed="${!n}">${label}</button>`).join('')}</div>` : ''}
  </div>
  <div class="award-story">
    <div class="prize-mark">${laurel}<strong>${stat}${i ? ' <em>prize</em>' : ''}</strong>${laurel}</div>
    <p class="meta">${category}</p>
    <h3>${title}</h3>
    <p>${['I reached the final as a solo developer with Dayflow HRMS in a field of over 7,000 participants.', 'My Fake Content Detection System took first place among more than 20 teams.', 'I led our team to second place in the college hackathon.'][i]}</p>
    <button class="under" data-award="${id}">${['View event &amp; certificate', 'View photos &amp; certificates', 'View award photo'][i]} ${icon('Plus')}</button>
  </div></article>`
}
const hall = `<section id="achievements" class="pad">${scenery('awards')}
<header class="scene-heading hall-head">${header(4, 'Recognition & awards')}<h2>${row('The hall of ' + prints)} ${row('<em>recognition.</em>')}</h2></header>
${[1, 2, 0].map(exhibit).join('')}
<div class="honours">${[5, 3, 4].map(award).join('')}</div></section>`
const projectHead = `<header class="project-stage scene-heading">${scenery('projects')}
${header(3, 'Projects')}
<div class="gallery-head"><h2>${word('Selected', 'photo')} <em>${word('work.')}</em><svg class="ink-line" viewBox="0 0 280 30" fill="none" aria-hidden="true"><path d="M4 24C83 7 213 -1 272 9 Q276 11 246 15" pathLength="1" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></h2>
${external(gh, brand('github') + '40+ GitHub projects ' + icon('ArrowUpRight'))}</div></header>`
const school = `<section id="education" class="pad paper">${scenery('education')}${header(6, 'Education')}<h2>${word('The')} <em>${word('foundation.', 'photo')}</em></h2>
<div class="documents"><article><p class="meta">University College of Engineering, Kanchipuram <span>2023 – 2027</span></p><h3>B.E. Computer Science <em>&amp; Engineering</em></h3><p>CGPA <strong>8.21</strong> / 10</p></article>
<article><p class="meta">Sri Ayyan Vidhyasharam Hr. Sec. School <span>2023</span></p><h3>Higher Secondary <em>Certificate</em></h3><p><strong>86.5%</strong></p></article></div>
<div class="footnotes"><div id="certifications"><h3>Certifications</h3><p>${certs}</p></div><div><h3>Languages</h3>English (professional) · Tamil (native)</div></div></section>`
const contact = `<section id="contact" class="pad">${scenery('contact')}
<p class="kicker">Available for internships</p><h2>${row('Ideas deserve')} ${row('to become ' + signature)}</h2>
<p>Let’s build something meaningful.</p>
<div class="mail"><a class="magnet" href="mailto:${email}">${email} <i>${icon('ArrowUpRight')}</i></a><button id="copy" aria-label="Copy email address">${icon('Copy')}</button><small role="status"></small></div>
<div class="links">${socials}${resume}</div>
<div class="contact-data"><a href="tel:+918072261386">+91 80722 61386</a><span>Sholinghur, Tamil Nadu, India</span><time></time></div>
<footer><strong>${mark} THUYAVAN M</strong><small class="meta">Designed &amp; engineered with purpose.</small><a href="#hero">Back to top ${icon('ArrowUp')}</a></footer></section>`
export const HTML = `${nav}<main>${home}${about}${career}<section id="projects" class="pad">${projectHead}${renderProjects()}</section>${hall}${system}${school}${contact}</main>`
