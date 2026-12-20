import {
  Maximize2,
  ArrowDown,
  ArrowDownRight,
  ArrowUp,
  ArrowUpRight,
  Download,
  Eye,
  Copy,
  Mail,
  House,
  UserRound,
  BriefcaseBusiness,
  Hexagon,
  PanelsTopLeft,
  Trophy,
  FileText,
  Plus,
  X,
  MapPin,
  Phone,
  GraduationCap,
  Globe2,
  Layers,
  Mouse,
  Check,
  Menu,
  RotateCcw,
  Pause,
  Play,
  ChevronRight,
} from 'lucide'

const symbols = {
  Maximize2,
  ArrowDown,
  ArrowDownRight,
  ArrowUp,
  ArrowUpRight,
  Download,
  Eye,
  Copy,
  Mail,
  House,
  UserRound,
  BriefcaseBusiness,
  Hexagon,
  PanelsTopLeft,
  Trophy,
  FileText,
  Plus,
  X,
  MapPin,
  Phone,
  GraduationCap,
  Globe2,
  Layers,
  Mouse,
  Check,
  Menu,
  RotateCcw,
  Pause,
  Play,
  ChevronRight,
}
export type Icon = keyof typeof symbols
export const icon = (name: Icon) =>
  `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${symbols[
    name
  ]
    .map(
      ([tag, attrs]) =>
        `<${tag} ${Object.entries(attrs)
          .map(([k, v]) => `${k}="${v}"`)
          .join(' ')}/>`,
    )
    .join('')}</svg>`
export const brand = (name: string) =>
  `<img loading="lazy" class="brand ${name}" src="/icons/${name}.${name === 'antigravity' ? 'png' : 'svg'}" width="22" height="22" alt="">`
export const gh = 'https://github.com/Thuyavan28/'
export const linkedin = 'https://www.linkedin.com/in/thuyavan-m-596174355/'
export const external = (url: string, text: string) =>
  `<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`
export const tags = (list: string) =>
  `<ul class="tags">${list
    .split('|')
    .map((tag) => `<li>${tag}</li>`)
    .join('')}</ul>`
