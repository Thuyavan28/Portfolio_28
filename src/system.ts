import { scenery } from './scenery'
import { word } from './headings'
import { brand, icon } from './icons'
import { projects } from './projects'
type Skill = [name: string, logo: string, use: string, id?: string]
export const stages: [string, Skill[]][] = [
  [
    'User interface',
    [
      [
        'React',
        'react',
        'I split complex screens into smaller components, such as the controls and charts in my algorithm lab.',
        'learn',
      ],
      [
        'React Native',
        'reactnative',
        'I build product views, preference screens and cart flows for VELORA.',
        'velora',
      ],
      ['Expo', 'expo', 'I develop and preview the React Native storefront with Expo.', 'velora'],
      [
        'Flutter',
        'flutter',
        'I compose widgets for intake controls, progress charts and reminders.',
        'aqua',
      ],
      ['Dart', 'dart', 'I connect keypad events to calculation state and update the display.', 'calc'],
      [
        'JavaScript',
        'javascript',
        'I request weather data and update conditions when a visitor enters a city.',
        'weather',
      ],
      [
        'TypeScript',
        'typescript',
        'I model the data that changes between steps in an algorithm.',
        'learn',
      ],
      ['HTML5', 'html5', 'I structure forms and reading order with semantic elements.', 'library'],
      ['CSS3', 'css3', 'I adapt layouts and spacing to different screen sizes.', 'news'],
      [
        'Tailwind CSS',
        'tailwindcss',
        'I use utility classes to style dashboard layouts for employees and managers.',
        'dayflow',
      ],
      ['Next.js', 'nextjs', 'I use component-based routing for React web interfaces.'],
      ['Zustand', 'zustand', 'I keep shared client state in small stores.', 'bus'],
      [
        'TanStack Query',
        'tanstack',
        'I track data fetching, caching and refreshes separately from interface state.',
        'bus',
      ],
      ['Redux Toolkit', 'redux', 'I organise predictable state updates into slices.'],
    ],
  ],
  [
    'API gateway',
    [
      [
        'JWT',
        'jsonwebtokens',
        'I use token authentication in MERN applications and check access at protected endpoints.',
        'experience',
      ],
      [
        'OWASP Top 10',
        'owasp',
        'I assessed two client environments and documented remediation steps during my security internship.',
        'experience',
      ],
      [
        'Burp Suite',
        'burpsuite',
        'I reviewed web requests and authentication behaviour during authorised client assessments.',
        'experience',
      ],
      [
        'OWASP ZAP',
        'zap',
        'I used web application checks to support vulnerability reports at Approtech.',
        'experience',
      ],
      [
        'Nmap',
        '',
        'I documented exposed ports and service visibility in the scope of my internship.',
        'experience',
      ],
      ['OAuth 2.0', 'oauth', 'I work with delegated access and role-based permissions.'],
    ],
  ],
  [
    'Backend services',
    [
      ['Node.js', 'nodejs', 'I build services for product views, cart changes and checkout.', 'velora'],
      [
        'Express.js',
        'express',
        'I map requests to application logic and return role-specific records.',
        'dayflow',
      ],
      [
        'REST APIs',
        '',
        'I linked seven endpoints to MySQL and validated requests and responses at IVW.',
        'experience',
      ],
      ['Python', 'python', 'I connect specialist agents in a product research workflow.', 'offer'],
      ['NestJS', 'nestjs', 'I separate handlers and services in modular Node.js applications.'],
      ['Java', 'java', 'I practise object-oriented design and data structures in Java.'],
      [
        'C',
        'c',
        'I studied memory, functions and procedural programming in my C coursework.',
        'education',
      ],
      ['Jest', 'jest', 'I test JavaScript logic and expected results.'],
    ],
  ],
  [
    'Database',
    [
      [
        'MongoDB',
        'mongodb',
        'I use atomic writes and unique indexes to protect seat reservations.',
        'bus',
      ],
      [
        'PostgreSQL',
        'postgresql',
        'I use relational data for attendance, payroll and leave requests.',
        'dayflow',
      ],
      [
        'MySQL',
        'mysql',
        'I integrated SQL records with the attendance dashboard at IVW.',
        'experience',
      ],
      ['Neon', 'neon', 'I hosted the PostgreSQL database for Dayflow HRMS.', 'dayflow'],
      ['Supabase', 'supabase', 'I work with managed PostgreSQL storage and data access.'],
      [
        'MongoDB Compass',
        'mongodb',
        'I inspect document structures and query results during development.',
      ],
    ],
  ],
  [
    'Cache',
    [
      [
        'Redis',
        'redis',
        'I use key-based caching to avoid repeated work. My detection system also reuses analysis results for repeated requests.',
        'truth',
      ],
      [
        'TanStack Query',
        'tanstack',
        'I control when the client reuses a result or asks the API for a fresh response.',
        'bus',
      ],
    ],
  ],
  [
    'AI services',
    [
      [
        'Gemini API',
        'googlegemini',
        'I run concurrent requests across detection modules and return a confidence score.',
        'truth',
      ],
      [
        'OpenRouter',
        'openrouter',
        'I integrated a drug interaction check into the patient data exchange.',
        'rx',
      ],
      [
        'Prompt engineering',
        '',
        'I structure generative AI requests for a specific task. My studies also cover retrieval-augmented generation.',
        'offer',
      ],
      [
        'Antigravity',
        'antigravity',
        'I use AI-assisted workflows while developing and reviewing code.',
      ],
    ],
  ],
  [
    'Deployment',
    [
      ['Git', 'git', 'I used branches and code review in a four-engineer Agile team.', 'experience'],
      ['GitHub', 'github', 'I publish project code and keep a history of changes.', 'aqua'],
      ['Postman', 'postman', 'I check API request formats, status codes and response bodies.'],
      ['VS Code', 'vscode', 'I edit, debug and navigate web and mobile projects.'],
      ['Vercel', 'vercel', 'I deploy frontend applications including AlgoLearn.', 'learn'],
      ['Netlify', 'netlify', 'I publish static web applications including NewsExplorer.', 'news'],
      ['Render', 'render', 'I deployed my web expense tracker on Render.', 'expense'],
      ['GitHub Actions', 'githubactions', 'I work with CI/CD workflows to automate repository tasks.'],
      ['Docker', 'docker', 'I package dependencies into repeatable development environments.'],
      ['Figma', 'figma', 'I plan screen components and interface spacing.'],
      [
        'Chrome DevTools',
        'chrome',
        'I inspect responsive layouts, network requests and rendering performance.',
      ],
      ['Linux', 'linux', 'I work with shell commands and development environments.'],
    ],
  ],
]
export function skillDetail(i: number, j: number) {
  const [stage, skills] = stages[i],
    [name, , text, id] = skills[j]
  const project = projects.find((p) => p.id === id)
  const target = project ? 'project/' + id : id || 'projects'
  return `<p class="kicker">${stage}</p><h3>${name}</h3><p>${text}</p>
<a class="under" href="#${target}">${project?.name ?? (id === 'education' ? 'Education' : id === 'experience' ? 'Internships' : 'Browse my projects')} ${icon('ArrowUpRight')}</a>`
}
export function toolbox(i: number) {
  return stages[i][1]
    .map(
      ([name, logo], j) =>
        `<button data-tech="${j}" aria-pressed="${j === 0}">${logo ? brand(logo) : ''}${name}</button>`,
    )
    .join('')
}
const tools = [
  ['vercel', 'Vercel'],
  ['vscode', 'VS Code'],
  ['antigravity', 'Antigravity'],
  ['postman', 'Postman'],
  ['github', 'GitHub'],
  ['git', 'Git'],
  ['chrome', 'Chrome DevTools'],
  ['mongodb', 'MongoDB Compass'],
]
export const system = `<section id="skills">${scenery('skills')}
<div class="orbit-wrap">
    <div class="section-head"><p class="eyebrow">Interactive stack</p><h2>${word('Tech')} ${word('Orbit', 'outline')}</h2></div>
    <div class="skills-layout-orb">
      <article class="skills-orb-card">
        <div class="skills-orb-container"><canvas id="skills-canvas" role="img" aria-label="JavaScript surrounded by frontend, server, database and development technologies. The full stack is listed below."></canvas></div>
        <div class="skills-orb-copy"><h3>Technologies I work with</h3><p>Frontend, mobile, backend, database and deployment tools from my projects.</p></div>
      </article>
      <aside class="developer-tools-panel" aria-label="Developer tools">
        <div class="tools-panel-head"><p class="eyebrow">Daily toolkit</p><h3>Tools I use</h3></div>
        <div class="tools-marquee" tabindex="0" aria-label="Tools I use"><div class="tools-marquee-track">
          ${[...tools, ...tools].map(([logo, label], i) => `<div class="tool-row" ${i >= tools.length ? 'aria-hidden="true"' : ''}><span class="tool-logo">${brand(logo)}</span><strong>${label}</strong></div>`).join('')}
        </div></div>
      </aside>
    </div>
    
<div class="skill-selector"><div class="group-tabs" role="group" aria-label="Skill categories">${['Web & mobile', 'Security', 'Backend', 'Databases', 'Cache', 'AI', 'Tools'].map((name, i) => `<button aria-pressed="${!i}" data-stage="${i}">${name}</button>`).join('')}</div>
<button id="pause-orbit">${icon('Pause')} Pause motion</button></div>
<div class="bench"><div class="toolbox" role="group" aria-label="Technologies">${toolbox(0)}</div>
<div class="tech-note" aria-live="polite">${skillDetail(0, 0)}</div></div></div></section>`
