interface BrandLogoProps {
  variant?: 'default' | 'onDark';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const LOGO_SRC =
  '/assets/aistudio/WhatsApp_Image_2026-11-19_at_12.27.10_PM_450c106b.jpeg';

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-[76px] h-[50px]',
  md: 'w-[86px] h-[56px]',
  lg: 'w-[120px] h-[78px]',
};

export function BrandLogo({
  variant = 'default',
  size = 'md',
  className = '',
}: BrandLogoProps) {
  if (variant === 'onDark') {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-xl bg-white px-3.5 py-2 shadow-sm ${className}`}
      >
        <span className={`block overflow-hidden ${SIZE_CLASSES[size]}`}>
          <img
            src={LOGO_SRC}
            alt="Akshar Academy"
            className="w-full h-full object-cover object-center"
          />
        </span>
      </span>
    );
  }

  return (
    <span
      className={`inline-block overflow-hidden shrink-0 ${SIZE_CLASSES[size]} ${className}`}
    >
      <img
        src={LOGO_SRC}
        alt="Akshar Academy"
        className="w-full h-full object-cover object-center mix-blend-multiply"
      />
    </span>
  );
}
