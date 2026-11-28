import {useState} from 'react';
import type {BoardTopper} from '../data/academyData';
import {ResilientImage} from './ResilientImage';

// Pixel coordinates in the original result posters; CSS preserves photo proportions.
export const TOPPER_PORTRAIT_FRAMES: Record<string, [number, number, number, number]> = {
  'hetvi-solanki-2023': [65, 128, 150, 190],
  'bhakti-trivedi-2024': [340, 128, 150, 190],
  'meghal-rohit-2023': [610, 128, 150, 190],
  'prince-rohit-2025': [880, 132, 150, 190],
  'krish-prajapati-2025': [23, 501, 87, 120],
  'hansika-kaduskar-2022': [287, 503, 87, 120],
  'darshil-makwana-2025': [552, 502, 87, 120],
  'devanshu-kekan-2025': [817, 501, 87, 120],
  'harish-suthar-2024': [23, 639, 87, 120],
  'dev-parmar-2024': [287, 639, 87, 120],
  'deep-parmar-2024': [552, 639, 87, 120],
  'ved-parekh-2022': [817, 639, 87, 120],
  'yuvrajsinh-2024': [23, 780, 87, 120],
  'vikas-kumhar-2024': [287, 780, 87, 120],
  'dhruv-talpada-2025': [552, 780, 87, 120],
  'mihir-talpada-2022': [817, 780, 87, 120],
  'charvi-vyas-2025': [23, 943, 87, 120],
  'syam-gujarya-2025': [817, 943, 87, 120],
  'roshni-rajput-2025': [76, 930, 130, 150],
  'lakshita-parmar-2025': [424, 926, 130, 150],
  'harshit-prajapati-2025': [777, 924, 130, 150],
  'soham-thakkar-2025': [778, 637, 130, 155],
  'kinna-salat-2025': [76, 930, 130, 150],
  'shrey-parekh-2025': [427, 929, 130, 150],
  'tanvi-valand-2025': [777, 937, 130, 150],
};

const POSTER_SOURCES: Record<string, string> = {
  'roshni-rajput-2025': 'ssc-2025-english',
  'lakshita-parmar-2025': 'ssc-2025-english',
  'harshit-prajapati-2025': 'ssc-2025-english',
  'soham-thakkar-2025': 'ssc-2025-gujarati',
  'kinna-salat-2025': 'ssc-2025-gujarati',
  'shrey-parekh-2025': 'ssc-2025-gujarati',
  'tanvi-valand-2025': 'ssc-2025-gujarati',
};

export function TopperPortrait({topper}: {topper: BoardTopper}) {
  const [failed, setFailed] = useState(false);
  const frame = topper.photo === undefined ? TOPPER_PORTRAIT_FRAMES[topper.id] : undefined;
  const poster = POSTER_SOURCES[topper.id];
  const posterWidth = poster ? 1131 : 1080;
  const posterHeight = poster ? 1600 : 1080;
  return <div className={`relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl font-display text-sm font-bold ${frame && !topper.photo && !failed ? 'bg-slate-100' : topper.accentTone}`}>
    {topper.photo ? <ResilientImage src={topper.photo} alt={topper.name} className="h-full w-full object-cover object-top" /> : frame && !failed ? <span className="relative block h-full shrink-0 overflow-hidden" style={{width:`${frame[2] / frame[3] * 100}%`}}>
      <img
        src={`/assets/academy/${poster || 'ssc-achievers'}.jpg`} alt={topper.name} loading="lazy" onError={() => setFailed(true)}
        className="pointer-events-none absolute max-w-none"
        style={{width:`${posterWidth / frame[2] * 100}%`, height:`${posterHeight / frame[3] * 100}%`, left:`${-frame[0] / frame[2] * 100}%`, top:`${-frame[1] / frame[3] * 100}%`}}
      />
    </span> : topper.initials}
  </div>;
}
