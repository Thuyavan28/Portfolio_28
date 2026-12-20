// The text in flow sets the final line width, including when motion is off.
export const word = (text: string, effect?: 'outline' | 'photo') =>
  effect
    ? `<span class="reveal-word ${effect}-type" data-print="${text}"><span>${text}</span></span>`
    : `<span class="reveal-word">${text}</span>`

export const row = (text: string) => `<span class="mask"><span>${text}</span></span>`

export const prints = `<span class="event-prints" aria-hidden="true">
  ${['kings', 'kings-prize', 'saveetha']
    .map(
      (file) =>
        `<img src="/work/${file}-preview.webp" width="160" height="110" loading="lazy" decoding="async" alt="">`,
    )
    .join('')}
</span>`

// One continuous stroke through the letters, then the dot and a finishing stroke.
export const signature = `<em class="signature">real.<svg aria-hidden="true" focusable="false"
  viewBox="0 0 214 118" preserveAspectRatio="none" fill="none" stroke="currentColor"
  stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round">
  <path pathLength="1" d="M3 84Q15 74 26 54L13 91Q39 42 46 54Q49 60 44 67Q49 70 56 68
  C84 63 88 41 72 48C57 54 43 92 64 89Q78 87 96 62
  C111 39 135 40 126 56C128 39 105 44 93 66C83 87 93 100 124 55
  L130 44C104 107 135 88 160 49C186 8 177 -14 151 40C129 87 141 103 181 65"/>
  <path pathLength="1" stroke-width="8.5" d="M188 82l1 -2"/>
  <path pathLength="1" stroke-width="2.6" d="M21 109C76 98 167 91 210 99Q219 102 177 106"/>
</svg></em>`
