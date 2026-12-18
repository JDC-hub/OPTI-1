import React from 'react';

interface FamiliarSkillPixelIconProps {
  element?: string;
  size?: number;
  className?: string;
}

/**
 * Crisp 16x16 pixel-art skill icons for Familiar skills matching the game's
 * gear/relic/resource pixel style.
 */
export const FamiliarSkillPixelIcon: React.FC<FamiliarSkillPixelIconProps> = ({
  element = 'Astral',
  size = 24,
  className = '',
}) => {
  const key = element.toLowerCase();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated shrink-0 ${className}`}
    >
      {/* Frame */}
      <rect x="0" y="0" width="16" height="16" rx="2" fill="#0B0E14" />
      <rect x="1" y="1" width="14" height="14" fill="#171C28" />

      {key.includes('ember') || key.includes('fire') || key.includes('ash') ? (
        <>
          <rect x="7" y="2" width="2" height="2" fill="#FEF08A" />
          <rect x="6" y="4" width="4" height="2" fill="#FB923C" />
          <rect x="4" y="6" width="8" height="4" fill="#EA580C" />
          <rect x="5" y="7" width="6" height="3" fill="#FB923C" />
          <rect x="6" y="8" width="4" height="3" fill="#FDE047" />
          <rect x="5" y="10" width="6" height="3" fill="#DC2626" />
          <rect x="7" y="10" width="2" height="2" fill="#FEF9C3" />
        </>
      ) : key.includes('verdant') || key.includes('earth') || key.includes('blight') ? (
        <>
          <rect x="7" y="2" width="3" height="2" fill="#86EFAC" />
          <rect x="5" y="4" width="6" height="3" fill="#22C55E" />
          <rect x="4" y="6" width="8" height="3" fill="#16A34A" />
          <rect x="6" y="5" width="2" height="2" fill="#BBF7D0" />
          <rect x="6" y="9" width="4" height="2" fill="#15803D" />
          <rect x="7" y="11" width="2" height="3" fill="#92400E" />
        </>
      ) : key.includes('gale') || key.includes('air') || key.includes('water') || key.includes('frost') ? (
        <>
          <rect x="3" y="4" width="8" height="2" fill="#7DD3FC" />
          <rect x="10" y="3" width="3" height="2" fill="#E0F2FE" />
          <rect x="2" y="7" width="10" height="2" fill="#38BDF8" />
          <rect x="11" y="6" width="2" height="2" fill="#BAE6FD" />
          <rect x="4" y="10" width="8" height="2" fill="#0284C7" />
          <rect x="11" y="11" width="2" height="2" fill="#7DD3FC" />
        </>
      ) : (
        /* Astral / Light / Shadow */
        <>
          <rect x="7" y="2" width="2" height="12" fill="#E9D5FF" />
          <rect x="2" y="7" width="12" height="2" fill="#C084FC" />
          <rect x="5" y="5" width="6" height="6" fill="#A855F7" />
          <rect x="6" y="6" width="4" height="4" fill="#F3E8FF" />
          <rect x="7" y="7" width="2" height="2" fill="#FFFFFF" />
          <rect x="3" y="3" width="2" height="2" fill="#38BDF8" />
          <rect x="11" y="11" width="2" height="2" fill="#FACC15" />
        </>
      )}
    </svg>
  );
};
