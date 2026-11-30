import {useState} from 'react';
import type {BoardTopper} from '../data/academyData';
// Each frame gives the top-left pixel and side length of a square portrait crop.
type PortraitFrame = [left: number, top: number, size: number];

export const TOPPER_PORTRAIT_FRAMES: Record<string, PortraitFrame> = {
  'hetvi-solanki-2023': [44, 124, 195],
  'bhakti-trivedi-2024': [310, 124, 199],
  'meghal-rohit-2023': [583, 124, 199],
  'prince-rohit-2025': [853, 128, 195],
  'krish-prajapati-2025': [32, 500, 69],
  'hansika-kaduskar-2022': [287, 500, 87],
  'darshil-makwana-2025': [562, 501, 71],
  'devanshu-kekan-2025': [821, 499, 76],
  'harish-suthar-2024': [33, 636, 70],
  'dev-parmar-2024': [292, 636, 77],
  'deep-parmar-2024': [558, 636, 77],
  'ved-parekh-2022': [824, 636, 74],
  'yuvrajsinh-2024': [31, 778, 63],
  'vikas-kumhar-2024': [287, 777, 87],
  'dhruv-talpada-2025': [558, 778, 75],
  'mihir-talpada-2022': [822, 778, 77],
  'charvi-vyas-2025': [29, 941, 73],
  'syam-gujarya-2025': [824, 941, 75],
  'roshni-rajput-2025': [78, 929, 127],
  'lakshita-parmar-2025': [431, 918, 125],
  'harshit-prajapati-2025': [782, 917, 118],
  'soham-thakkar-2025': [786, 633, 129],
  'kinna-salat-2025': [78, 924, 120],
  'shrey-parekh-2025': [442, 921, 124],
  'tanvi-valand-2025': [780, 934, 119],
};

// Source dimensions and crops for the individual photos bundled with the site.
const PHOTO_FRAMES: Record<string, [width: number, height: number, frame: PortraitFrame]> = {
  '/assets/academy/yuvrajsinh-jadeja.png': [1024, 1536, [122, 78, 780]],
  '/assets/academy/divyaraj-rana-2026.jpg': [1166, 1349, [66, 18, 1034]],
  '/assets/academy/meshwa-gohil-2026.jpg': [1600, 1600, [392, 80, 740]],
  '/assets/academy/vrajraj-gohil-2026.jpg': [900, 1600, [105, 114, 680]],
  '/assets/academy/veer-vaghela-2026.jpg': [900, 1600, [174, 181, 620]],
  '/assets/academy/manav-patil-2024.jpg': [1163, 1353, [65, 9, 1033]],
  '/assets/academy/aryan-garg-2024.jpg': [1164, 1351, [64, 0, 1036]],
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

export function TopperPortrait({topper, large = false}: {topper: BoardTopper; large?: boolean}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const poster = POSTER_SOURCES[topper.id];
  const posterFrame = topper.photo === undefined ? TOPPER_PORTRAIT_FRAMES[topper.id] : undefined;
  const src = topper.photo || (posterFrame ? `/assets/academy/${poster || 'ssc-achievers'}.jpg` : '');
  const photoFrame = topper.photo ? PHOTO_FRAMES[topper.photo] : undefined;
  const crop = photoFrame ?? (posterFrame ? [poster ? 1131 : 1080, poster ? 1600 : 1080, posterFrame] as const : undefined);
  const showImage = src && failedSrc !== src;
  let cropStyle;
  if (crop) {
    const [width, height, [left, top, size]] = crop;
    cropStyle = {
      width: `${width / size * 100}%`,
      height: `${height / size * 100}%`,
      left: `${-left / size * 100}%`,
      top: `${-top / size * 100}%`,
    };
  }

  return (
    <div className={`relative flex ${large ? 'size-12' : 'size-11'} shrink-0 items-center justify-center overflow-hidden rounded-xl font-display text-sm font-bold ${showImage ? 'bg-slate-100' : topper.accentTone}`}>
      {showImage ? (
        <img
          src={src}
          alt={topper.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(src)}
          className={cropStyle ? 'absolute max-w-none' : 'size-full object-cover object-top'}
          style={cropStyle}
        />
      ) : topper.initials}
    </div>
  );
}
