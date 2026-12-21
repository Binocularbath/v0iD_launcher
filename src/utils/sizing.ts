export const TEXT_SIZE_OPTIONS: { px: number; className: string }[] = [
  { px: 14, className: 'text-[14px] leading-tight' },
  { px: 16, className: 'text-[16px] leading-tight' },
  { px: 18, className: 'text-[18px] leading-tight' },
  { px: 20, className: 'text-[20px] leading-tight' },
  { px: 22, className: 'text-[22px] leading-tight' },
  { px: 24, className: 'text-[24px] leading-tight' },
  { px: 26, className: 'text-[26px] leading-tight' },
  { px: 28, className: 'text-[28px] leading-tight' },
  { px: 30, className: 'text-[30px] leading-tight' },
  { px: 32, className: 'text-[32px] leading-tight' },
  { px: 34, className: 'text-[34px] leading-tight' },
  { px: 36, className: 'text-[36px] leading-tight' },
  { px: 38, className: 'text-[38px] leading-tight' },
  { px: 40, className: 'text-[40px] leading-tight' },
  { px: 42, className: 'text-[42px] leading-tight' },
  { px: 44, className: 'text-[44px] leading-tight' },
  { px: 46, className: 'text-[46px] leading-tight' },
  { px: 48, className: 'text-[48px] leading-tight' },
  { px: 50, className: 'text-[50px] leading-tight' },
  { px: 52, className: 'text-[52px] leading-tight' },
  { px: 54, className: 'text-[54px] leading-tight' },
  { px: 56, className: 'text-[56px] leading-tight' },
];

export const ROW_SPACING_OPTIONS: { px: number; gapClass: string }[] = [
  { px: 0, gapClass: 'gap-y-[0px]' },
  { px: 2, gapClass: 'gap-y-[2px]' },
  { px: 4, gapClass: 'gap-y-[4px]' },
  { px: 6, gapClass: 'gap-y-[6px]' },
  { px: 8, gapClass: 'gap-y-[8px]' },
  { px: 10, gapClass: 'gap-y-[10px]' },
  { px: 12, gapClass: 'gap-y-[12px]' },
  { px: 14, gapClass: 'gap-y-[14px]' },
  { px: 16, gapClass: 'gap-y-[16px]' },
  { px: 18, gapClass: 'gap-y-[18px]' },
  { px: 20, gapClass: 'gap-y-[20px]' },
  { px: 22, gapClass: 'gap-y-[22px]' },
  { px: 24, gapClass: 'gap-y-[24px]' },
  { px: 26, gapClass: 'gap-y-[26px]' },
  { px: 28, gapClass: 'gap-y-[28px]' },
  { px: 30, gapClass: 'gap-y-[30px]' },
  { px: 32, gapClass: 'gap-y-[32px]' },
  { px: 34, gapClass: 'gap-y-[34px]' },
  { px: 36, gapClass: 'gap-y-[36px]' },
  { px: 38, gapClass: 'gap-y-[38px]' },
  { px: 40, gapClass: 'gap-y-[40px]' },
];

export function findNearestIndex(options: { px: number }[], value: number): number {
  let bestIdx = 0;
  let bestDiff = Math.abs(options[0].px - value);
  for (let i = 1; i < options.length; i++) {
    const diff = Math.abs(options[i].px - value);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = i;
    }
  }
  return bestIdx;
}
