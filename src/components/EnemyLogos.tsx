import React from 'react';
import { CombatEffectId, EnemySkillDef, SkillElement } from '../types/game';

const ELEMENT_FRAME: Record<
  SkillElement | 'Chaos',
  { bg: string; inner: string; rim: string; accent: string }
> = {
  Blight: { bg: '#132207', inner: '#1E350B', rim: '#84CC16', accent: '#D9F99D' },
  Shadow: { bg: '#131033', inner: '#1F1B4D', rim: '#818CF8', accent: '#E0E7FF' },
  Ash: { bg: '#2B0C08', inner: '#4A140B', rim: '#F97316', accent: '#FED7AA' },
  Void: { bg: '#1E0836', inner: '#340F5C', rim: '#A855F7', accent: '#F3E8FF' },
  Water: { bg: '#071E33', inner: '#0C3559', rim: '#38BDF8', accent: '#E0F2FE' },
  Chaos: { bg: '#2B082E', inner: '#4A0D4F', rim: '#E879F9', accent: '#FAE8FF' },
  Fire: { bg: '#2E1008', inner: '#521D0D', rim: '#FB923C', accent: '#FEF08A' },
  Earth: { bg: '#241407', inner: '#42240B', rim: '#D97706', accent: '#FDE68A' },
  Air: { bg: '#06261E', inner: '#0B4234', rim: '#10B981', accent: '#D1FAE5' },
  Light: { bg: '#292107', inner: '#4A3B0B', rim: '#FACC15', accent: '#FEF9C3' },
};

export interface CombatEffectLogoProps {
  effectId: CombatEffectId;
  color?: string;
  size?: number;
  framed?: boolean;
}

export const CombatEffectLogo: React.FC<CombatEffectLogoProps> = ({
  effectId,
  color,
  size = 16,
  framed = true,
}) => {
  const renderPixels = () => {
    switch (effectId) {
      case 'aegis':
        return (
          <g>
            {/* Steel/Sky Kite Shield */}
            <rect x="3" y="2" width="10" height="2" fill="#BAE6FD" />
            <rect x="2" y="4" width="12" height="5" fill="#38BDF8" />
            <rect x="3" y="9" width="10" height="2" fill="#0284C7" />
            <rect x="5" y="11" width="6" height="2" fill="#0284C7" />
            <rect x="7" y="13" width="2" height="1" fill="#0369A1" />
            {/* Inner bevel & cross */}
            <rect x="4" y="4" width="8" height="4" fill="#0EA5E9" />
            <rect x="7" y="4" width="2" height="6" fill="#E0F2FE" />
            <rect x="5" y="6" width="6" height="2" fill="#E0F2FE" />
          </g>
        );
      case 'frenzy':
        return (
          <g>
            {/* Blazing Crimson Wrath Horn/Flame */}
            <rect x="2" y="3" width="2" height="3" fill="#FB7185" />
            <rect x="12" y="3" width="2" height="3" fill="#FB7185" />
            <rect x="4" y="5" width="8" height="7" fill="#E11D48" />
            <rect x="6" y="2" width="4" height="4" fill="#F97316" />
            <rect x="7" y="1" width="2" height="2" fill="#FDE047" />
            {/* Fierce eyes & fangs */}
            <rect x="5" y="7" width="2" height="2" fill="#FEF08A" />
            <rect x="9" y="7" width="2" height="2" fill="#FEF08A" />
            <rect x="5" y="10" width="1" height="2" fill="#FFFFFF" />
            <rect x="10" y="10" width="1" height="2" fill="#FFFFFF" />
            <rect x="6" y="12" width="4" height="2" fill="#9F1239" />
          </g>
        );
      case 'regen':
        return (
          <g>
            {/* Glowing Emerald Droplet + Vitality Cross */}
            <rect x="7" y="2" width="2" height="2" fill="#A7F3D0" />
            <rect x="5" y="4" width="6" height="3" fill="#34D399" />
            <rect x="4" y="7" width="8" height="5" fill="#10B981" />
            <rect x="5" y="12" width="6" height="2" fill="#059669" />
            <rect x="7" y="6" width="2" height="5" fill="#ECFDF5" />
            <rect x="5" y="8" width="6" height="1" fill="#ECFDF5" />
          </g>
        );
      case 'thorns':
        return (
          <g>
            {/* Spiked Briar Ring */}
            <rect x="7" y="1" width="2" height="3" fill="#FDA4AF" />
            <rect x="7" y="12" width="2" height="3" fill="#FB7185" />
            <rect x="1" y="7" width="3" height="2" fill="#FDA4AF" />
            <rect x="12" y="7" width="3" height="2" fill="#FB7185" />
            <rect x="3" y="3" width="2" height="2" fill="#F43F5E" />
            <rect x="11" y="3" width="2" height="2" fill="#F43F5E" />
            <rect x="3" y="11" width="2" height="2" fill="#E11D48" />
            <rect x="11" y="11" width="2" height="2" fill="#E11D48" />
            <rect x="4" y="4" width="8" height="8" fill="#881337" />
            <rect x="5" y="5" width="6" height="6" fill="#FB7185" />
            <rect x="6" y="6" width="4" height="4" fill="#1F1018" />
          </g>
        );
      case 'chaos_tether':
        return (
          <g>
            {/* Void Vortex Chain & Eye */}
            <rect x="2" y="2" width="3" height="3" fill="#C084FC" />
            <rect x="11" y="2" width="3" height="3" fill="#E879F9" />
            <rect x="2" y="11" width="3" height="3" fill="#E879F9" />
            <rect x="11" y="11" width="3" height="3" fill="#C084FC" />
            <rect x="4" y="5" width="8" height="6" fill="#7E22CE" />
            <rect x="5" y="4" width="6" height="8" fill="#A855F7" />
            <rect x="6" y="6" width="4" height="4" fill="#1E052B" />
            <rect x="7" y="7" width="2" height="2" fill="#F0ABFC" />
          </g>
        );
      case 'poison':
        return (
          <g>
            {/* Toxic Venom Drop / Skull */}
            <rect x="5" y="2" width="6" height="2" fill="#BEF264" />
            <rect x="3" y="4" width="10" height="5" fill="#84CC16" />
            <rect x="4" y="9" width="8" height="3" fill="#65A30D" />
            <rect x="5" y="6" width="2" height="2" fill="#1A2E05" />
            <rect x="9" y="6" width="2" height="2" fill="#1A2E05" />
            <rect x="6" y="10" width="1" height="2" fill="#ECFCCB" />
            <rect x="9" y="10" width="1" height="2" fill="#ECFCCB" />
            <rect x="11" y="11" width="2" height="3" fill="#A3E635" />
          </g>
        );
      case 'burn':
        return (
          <g>
            {/* Blazing Pixel Flame */}
            <rect x="7" y="1" width="2" height="3" fill="#FDE047" />
            <rect x="5" y="4" width="5" height="3" fill="#FB923C" />
            <rect x="10" y="3" width="2" height="3" fill="#F97316" />
            <rect x="3" y="7" width="10" height="5" fill="#EA580C" />
            <rect x="5" y="12" width="6" height="2" fill="#DC2626" />
            <rect x="6" y="7" width="4" height="4" fill="#FDE047" />
            <rect x="7" y="9" width="2" height="2" fill="#FFFFFF" />
          </g>
        );
      case 'armor_break':
        return (
          <g>
            {/* Fractured Shield Split in Two */}
            <rect x="2" y="3" width="5" height="6" fill="#F59E0B" />
            <rect x="3" y="9" width="4" height="3" fill="#D97706" />
            <rect x="9" y="3" width="5" height="6" fill="#FBBF24" />
            <rect x="9" y="9" width="4" height="3" fill="#B45309" />
            {/* Jagged Lightning Fracture */}
            <rect x="7" y="2" width="2" height="3" fill="#FEF08A" />
            <rect x="6" y="5" width="2" height="3" fill="#FFFFFF" />
            <rect x="8" y="8" width="2" height="3" fill="#FEF08A" />
            <rect x="7" y="11" width="2" height="3" fill="#FDE047" />
          </g>
        );
      case 'weaken':
        return (
          <g>
            {/* Broken Downward Sword */}
            <rect x="7" y="2" width="2" height="5" fill="#CBD5E1" />
            <rect x="4" y="5" width="8" height="2" fill="#94A3B8" />
            <rect x="6" y="8" width="3" height="2" fill="#64748B" />
            <rect x="8" y="10" width="2" height="2" fill="#94A3B8" />
            {/* Red Down Arrows */}
            <rect x="2" y="9" width="2" height="3" fill="#F43F5E" />
            <rect x="1" y="11" width="4" height="1" fill="#FB7185" />
            <rect x="12" y="9" width="2" height="3" fill="#F43F5E" />
            <rect x="11" y="11" width="4" height="1" fill="#FB7185" />
          </g>
        );
      case 'marked':
        return (
          <g>
            {/* Crosshair Target Sigil */}
            <rect x="4" y="3" width="8" height="2" fill="#E879F9" />
            <rect x="4" y="11" width="8" height="2" fill="#E879F9" />
            <rect x="3" y="4" width="2" height="8" fill="#C084FC" />
            <rect x="11" y="4" width="2" height="8" fill="#C084FC" />
            <rect x="7" y="1" width="2" height="3" fill="#F43F5E" />
            <rect x="7" y="12" width="2" height="3" fill="#F43F5E" />
            <rect x="1" y="7" width="3" height="2" fill="#F43F5E" />
            <rect x="12" y="7" width="3" height="2" fill="#F43F5E" />
            <rect x="7" y="7" width="2" height="2" fill="#FFFFFF" />
          </g>
        );
      case 'frozen':
        return (
          <g>
            {/* Jagged Pixel Ice Prism */}
            <rect x="7" y="1" width="2" height="14" fill="#E0F2FE" />
            <rect x="5" y="3" width="6" height="10" fill="#38BDF8" />
            <rect x="3" y="5" width="10" height="6" fill="#0EA5E9" />
            <rect x="2" y="7" width="12" height="2" fill="#BAE6FD" />
            <rect x="6" y="5" width="4" height="6" fill="#FFFFFF" opacity="0.85" />
            <rect x="4" y="13" width="8" height="2" fill="#0284C7" />
          </g>
        );
      case 'chained':
        return (
          <g>
            {/* Crossed Pixel Iron Shackles */}
            <rect x="2" y="2" width="4" height="3" fill="#CBD5E1" />
            <rect x="10" y="2" width="4" height="3" fill="#CBD5E1" />
            <rect x="4" y="4" width="3" height="3" fill="#94A3B8" />
            <rect x="9" y="4" width="3" height="3" fill="#94A3B8" />
            <rect x="6" y="6" width="4" height="4" fill="#F59E0B" />
            <rect x="7" y="7" width="2" height="2" fill="#FEF08A" />
            <rect x="4" y="9" width="3" height="3" fill="#94A3B8" />
            <rect x="9" y="9" width="3" height="3" fill="#94A3B8" />
            <rect x="2" y="11" width="4" height="3" fill="#64748B" />
            <rect x="10" y="11" width="4" height="3" fill="#64748B" />
          </g>
        );
      case 'light_lock':
      default:
        return (
          <g>
            {/* Frost-Chained Radiance / Shackle */}
            <rect x="5" y="2" width="6" height="2" fill="#93C5FD" />
            <rect x="4" y="4" width="2" height="3" fill="#60A5FA" />
            <rect x="10" y="4" width="2" height="3" fill="#60A5FA" />
            <rect x="3" y="7" width="10" height="6" fill="#3B82F6" />
            <rect x="4" y="8" width="8" height="4" fill="#1E3A8A" />
            <rect x="7" y="9" width="2" height="2" fill="#FDE047" />
            <rect x="2" y="6" width="12" height="1" fill="#E0F2FE" />
          </g>
        );
    }
  };

  if (!framed) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        className="pixelated shrink-0"
      >
        {renderPixels()}
      </svg>
    );
  }

  return (
    <span
      className="inline-flex items-center justify-center rounded bg-[#090D16] border shrink-0"
      style={{
        width: size,
        height: size,
        borderColor: color ?? '#475569',
      }}
    >
      <svg
        width={Math.max(10, size - 4)}
        height={Math.max(10, size - 4)}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        className="pixelated"
      >
        {renderPixels()}
      </svg>
    </span>
  );
};

export interface EnemySkillLogoProps {
  skill: Pick<EnemySkillDef, 'id' | 'element' | 'isHeavy' | 'selfBuff' | 'applyDebuff'>;
  size?: number;
}

function renderEnemySkillPixels(
  skill: Pick<EnemySkillDef, 'id' | 'element' | 'isHeavy' | 'selfBuff' | 'applyDebuff'>,
  accent: string,
  rim: string
) {
  switch (skill.id) {
    // ===== BLIGHT =====
    case 'en_blight_lash':
      return (
        <g>
          {/* Coiled mire kelp whip */}
          <rect x="4" y="16" width="4" height="3" fill="#4D7C0F" />
          <rect x="6" y="13" width="5" height="3" fill="#65A30D" />
          <rect x="9" y="10" width="6" height="3" fill="#84CC16" />
          <rect x="13" y="7" width="5" height="3" fill="#A3E635" />
          <rect x="16" y="4" width="3" height="3" fill="#ECFCCB" />
          <rect x="8" y="6" width="2" height="2" fill="#BEF264" />
        </g>
      );
    case 'en_blight_barrage':
      return (
        <g>
          {/* Twin jagged barnacle shards */}
          <rect x="4" y="14" width="3" height="5" fill="#84CC16" />
          <rect x="6" y="11" width="3" height="4" fill="#BEF264" />
          <rect x="8" y="8" width="3" height="4" fill="#ECFCCB" />
          <rect x="11" y="14" width="3" height="5" fill="#65A30D" />
          <rect x="13" y="10" width="3" height="4" fill="#A3E635" />
          <rect x="15" y="6" width="3" height="4" fill="#FFFFFF" />
        </g>
      );
    case 'en_blight_spit':
      return (
        <g>
          {/* Corrosive mire orb & droplets */}
          <rect x="8" y="6" width="8" height="8" fill="#65A30D" />
          <rect x="10" y="8" width="4" height="4" fill="#BEF264" />
          <rect x="5" y="15" width="3" height="4" fill="#84CC16" />
          <rect x="15" y="14" width="3" height="4" fill="#A3E635" />
          <rect x="11" y="16" width="2" height="3" fill="#D9F99D" />
        </g>
      );
    case 'en_blight_crush':
      return (
        <g>
          {/* Heavy abyssal fist & cracked impact */}
          <rect x="7" y="4" width="10" height="7" fill="#4D7C0F" />
          <rect x="8" y="5" width="8" height="5" fill="#84CC16" />
          <rect x="5" y="14" width="14" height="3" fill="#F59E0B" />
          <rect x="3" y="17" width="5" height="2" fill="#FDE047" />
          <rect x="16" y="17" width="5" height="2" fill="#FDE047" />
        </g>
      );
    case 'en_blight_shell':
      return (
        <g>
          {/* Spiral barnacle carapace shield */}
          <rect x="6" y="5" width="12" height="13" fill="#365314" />
          <rect x="8" y="6" width="8" height="10" fill="#84CC16" />
          <rect x="10" y="8" width="4" height="6" fill="#38BDF8" />
          <rect x="11" y="9" width="2" height="4" fill="#E0F2FE" />
        </g>
      );
    case 'en_blight_briar':
      return (
        <g>
          {/* Spiked reef briar crown */}
          <rect x="5" y="7" width="14" height="10" fill="#3F6212" />
          <rect x="7" y="4" width="2" height="4" fill="#FB7185" />
          <rect x="15" y="4" width="2" height="4" fill="#FB7185" />
          <rect x="11" y="3" width="2" height="5" fill="#F43F5E" />
          <rect x="8" y="9" width="8" height="6" fill="#84CC16" />
          <rect x="10" y="11" width="4" height="2" fill="#ECFCCB" />
        </g>
      );

    // ===== SHADOW =====
    case 'en_shadow_cut':
      return (
        <g>
          {/* Twin crossed eclipse arcs */}
          <rect x="4" y="16" width="4" height="3" fill="#6366F1" />
          <rect x="7" y="13" width="4" height="3" fill="#818CF8" />
          <rect x="10" y="10" width="4" height="3" fill="#E0E7FF" />
          <rect x="13" y="7" width="4" height="3" fill="#818CF8" />
          <rect x="16" y="4" width="3" height="3" fill="#FFFFFF" />
          <rect x="5" y="6" width="4" height="3" fill="#A5B4FC" />
          <rect x="15" y="15" width="4" height="3" fill="#6366F1" />
        </g>
      );
    case 'en_shadow_dart':
      return (
        <g>
          {/* Condensed dusk lance */}
          <rect x="4" y="17" width="3" height="2" fill="#4338CA" />
          <rect x="6" y="14" width="4" height="3" fill="#6366F1" />
          <rect x="9" y="11" width="4" height="3" fill="#818CF8" />
          <rect x="12" y="8" width="4" height="3" fill="#C7D2FE" />
          <rect x="15" y="5" width="4" height="4" fill="#FFFFFF" />
        </g>
      );
    case 'en_shadow_mark':
      return (
        <g>
          {/* Nightfall Eye Sigil */}
          <rect x="5" y="9" width="14" height="6" fill="#4C1D95" />
          <rect x="7" y="7" width="10" height="10" fill="#7C3AED" />
          <rect x="9" y="9" width="6" height="6" fill="#0B0A1A" />
          <rect x="11" y="10" width="2" height="4" fill="#E879F9" />
          <rect x="4" y="11" width="2" height="2" fill="#F43F5E" />
          <rect x="18" y="11" width="2" height="2" fill="#F43F5E" />
        </g>
      );
    case 'en_shadow_veil':
      return (
        <g>
          {/* Umbral horned surge */}
          <rect x="5" y="6" width="3" height="5" fill="#F43F5E" />
          <rect x="16" y="6" width="3" height="5" fill="#F43F5E" />
          <rect x="7" y="9" width="10" height="9" fill="#4338CA" />
          <rect x="9" y="11" width="6" height="5" fill="#818CF8" />
          <rect x="11" y="6" width="2" height="5" fill="#E0E7FF" />
        </g>
      );
    case 'en_shadow_drain':
      return (
        <g>
          {/* Gloom siphon vortex */}
          <rect x="6" y="6" width="12" height="12" fill="#312E81" />
          <rect x="8" y="8" width="8" height="8" fill="#6366F1" />
          <rect x="10" y="10" width="4" height="4" fill="#0B0A1A" />
          <rect x="4" y="10" width="3" height="4" fill="#C7D2FE" />
          <rect x="17" y="10" width="3" height="4" fill="#C7D2FE" />
          <rect x="11" y="4" width="2" height="3" fill="#A5B4FC" />
        </g>
      );

    // ===== ASH =====
    case 'en_ash_flurry':
      return (
        <g>
          {/* Scorching double cleave */}
          <rect x="4" y="15" width="4" height="4" fill="#DC2626" />
          <rect x="7" y="12" width="5" height="4" fill="#F97316" />
          <rect x="11" y="8" width="5" height="4" fill="#FDE047" />
          <rect x="15" y="4" width="4" height="4" fill="#FFFFFF" />
          <rect x="14" y="14" width="5" height="4" fill="#FB923C" />
        </g>
      );
    case 'en_ash_spark':
      return (
        <g>
          {/* Blazing ember orb */}
          <rect x="7" y="7" width="10" height="10" fill="#EA580C" />
          <rect x="9" y="9" width="6" height="6" fill="#FACC15" />
          <rect x="11" y="11" width="2" height="2" fill="#FFFFFF" />
          <rect x="5" y="5" width="2" height="2" fill="#FDE047" />
          <rect x="17" y="6" width="2" height="2" fill="#FB923C" />
          <rect x="16" y="17" width="2" height="2" fill="#FDE047" />
        </g>
      );
    case 'en_ash_brand':
      return (
        <g>
          {/* Cinderbrand skull-flame */}
          <rect x="9" y="3" width="6" height="4" fill="#FDE047" />
          <rect x="6" y="7" width="12" height="8" fill="#EA580C" />
          <rect x="8" y="10" width="2" height="2" fill="#FEF08A" />
          <rect x="14" y="10" width="2" height="2" fill="#FEF08A" />
          <rect x="8" y="15" width="8" height="4" fill="#DC2626" />
        </g>
      );
    case 'en_ash_mortar':
      return (
        <g>
          {/* Molten hammer crush */}
          <rect x="6" y="4" width="12" height="6" fill="#78350F" />
          <rect x="7" y="5" width="10" height="4" fill="#F97316" />
          <rect x="11" y="10" width="2" height="7" fill="#D97706" />
          <rect x="4" y="16" width="16" height="3" fill="#FACC15" />
        </g>
      );
    case 'en_ash_spikes':
      return (
        <g>
          {/* Red-hot spiked plate */}
          <rect x="6" y="8" width="12" height="10" fill="#991B1B" />
          <rect x="8" y="10" width="8" height="6" fill="#FB7185" />
          <rect x="7" y="4" width="2" height="4" fill="#FDE047" />
          <rect x="11" y="3" width="2" height="5" fill="#FDE047" />
          <rect x="15" y="4" width="2" height="4" fill="#FDE047" />
        </g>
      );
    case 'en_ash_war_cry':
      return (
        <g>
          {/* Furnace Warcry roaring helm */}
          <rect x="6" y="6" width="12" height="11" fill="#DC2626" />
          <rect x="4" y="4" width="3" height="5" fill="#FDE047" />
          <rect x="17" y="4" width="3" height="5" fill="#FDE047" />
          <rect x="9" y="11" width="6" height="4" fill="#FEF08A" />
          <rect x="8" y="8" width="2" height="2" fill="#FFFFFF" />
          <rect x="14" y="8" width="2" height="2" fill="#FFFFFF" />
        </g>
      );

    // ===== VOID =====
    case 'en_void_lance':
      return (
        <g>
          {/* Twin frost-void spears */}
          <rect x="4" y="16" width="3" height="3" fill="#7E22CE" />
          <rect x="7" y="13" width="3" height="3" fill="#A855F7" />
          <rect x="10" y="10" width="3" height="3" fill="#38BDF8" />
          <rect x="13" y="6" width="4" height="4" fill="#E0F2FE" />
          <rect x="9" y="16" width="3" height="2" fill="#9333EA" />
          <rect x="15" y="10" width="4" height="3" fill="#BAE6FD" />
        </g>
      );
    case 'en_void_shard':
      return (
        <g>
          {/* Diamond rime crystal */}
          <rect x="11" y="4" width="2" height="16" fill="#E9D5FF" />
          <rect x="8" y="7" width="8" height="10" fill="#A855F7" />
          <rect x="6" y="10" width="12" height="4" fill="#C084FC" />
          <rect x="10" y="10" width="4" height="4" fill="#FFFFFF" />
        </g>
      );
    case 'en_void_lock':
      return (
        <g>
          {/* Null Stasis Frost Shackle */}
          <rect x="6" y="6" width="12" height="12" fill="#4C1D95" />
          <rect x="8" y="8" width="8" height="8" fill="#818CF8" />
          <rect x="10" y="10" width="4" height="4" fill="#0B0E14" />
          <rect x="4" y="11" width="16" height="2" fill="#E0F2FE" />
        </g>
      );
    case 'en_void_regen':
      return (
        <g>
          {/* Glacial Bastion Prism */}
          <rect x="6" y="5" width="12" height="13" fill="#0F766E" />
          <rect x="8" y="7" width="8" height="9" fill="#34D399" />
          <rect x="11" y="8" width="2" height="7" fill="#ECFDF5" />
          <rect x="9" y="11" width="6" height="2" fill="#ECFDF5" />
        </g>
      );
    case 'en_void_collapse':
      return (
        <g>
          {/* Frostcrown Rupture Crown */}
          <rect x="5" y="11" width="14" height="7" fill="#6B21A8" />
          <rect x="6" y="6" width="2" height="5" fill="#38BDF8" />
          <rect x="11" y="4" width="2" height="7" fill="#E0F2FE" />
          <rect x="16" y="6" width="2" height="5" fill="#38BDF8" />
          <rect x="9" y="13" width="6" height="3" fill="#F0ABFC" />
        </g>
      );

    // ===== WATER =====
    case 'en_water_lash':
      return (
        <g>
          {/* Riptide crescent whip */}
          <rect x="4" y="14" width="4" height="4" fill="#0284C7" />
          <rect x="7" y="10" width="5" height="4" fill="#0EA5E9" />
          <rect x="11" y="7" width="6" height="4" fill="#38BDF8" />
          <rect x="14" y="4" width="5" height="3" fill="#E0F2FE" />
        </g>
      );
    case 'en_water_dirge':
      return (
        <g>
          {/* Haunting Siren Waves */}
          <rect x="5" y="7" width="14" height="2" fill="#7DD3FC" />
          <rect x="4" y="11" width="16" height="2" fill="#38BDF8" />
          <rect x="6" y="15" width="12" height="2" fill="#0284C7" />
          <rect x="10" y="5" width="4" height="12" fill="#BAE6FD" opacity="0.7" />
        </g>
      );
    case 'en_water_surge':
      return (
        <g>
          {/* Crashing Undertow Curl */}
          <rect x="4" y="12" width="16" height="6" fill="#0369A1" />
          <rect x="6" y="7" width="10" height="5" fill="#0EA5E9" />
          <rect x="12" y="5" width="6" height="4" fill="#7DD3FC" />
          <rect x="15" y="8" width="3" height="2" fill="#FFFFFF" />
        </g>
      );
    case 'en_water_ward':
      return (
        <g>
          {/* Siren Tide-Veil Shell & Dew */}
          <rect x="6" y="5" width="12" height="13" fill="#0C4A6E" />
          <rect x="8" y="7" width="8" height="9" fill="#38BDF8" />
          <rect x="11" y="8" width="2" height="6" fill="#ECFDF5" />
          <rect x="9" y="10" width="6" height="2" fill="#ECFDF5" />
        </g>
      );
    case 'en_water_maelstrom':
      return (
        <g>
          {/* Sovereign Whirlpool */}
          <rect x="5" y="5" width="14" height="14" fill="#0369A1" />
          <rect x="7" y="7" width="10" height="10" fill="#38BDF8" />
          <rect x="9" y="9" width="6" height="6" fill="#0C4A6E" />
          <rect x="11" y="11" width="2" height="2" fill="#FFFFFF" />
          <rect x="4" y="9" width="3" height="3" fill="#BAE6FD" />
          <rect x="17" y="12" width="3" height="3" fill="#BAE6FD" />
        </g>
      );

    // ===== CHAOS =====
    case 'en_chaos_slash':
      return (
        <g>
          {/* Rift Cleave Void Seam */}
          <rect x="4" y="16" width="4" height="3" fill="#A855F7" />
          <rect x="7" y="13" width="4" height="3" fill="#D946EF" />
          <rect x="10" y="9" width="4" height="4" fill="#FAE8FF" />
          <rect x="13" y="5" width="5" height="4" fill="#F0ABFC" />
        </g>
      );
    case 'en_chaos_rift':
      return (
        <g>
          {/* Eclipse Fracture Star */}
          <rect x="11" y="3" width="2" height="18" fill="#E879F9" />
          <rect x="3" y="11" width="18" height="2" fill="#E879F9" />
          <rect x="8" y="8" width="8" height="8" fill="#701A75" />
          <rect x="10" y="10" width="4" height="4" fill="#FFFFFF" />
        </g>
      );
    case 'en_chaos_tether':
      return (
        <g>
          {/* Chaos Marionette Chains */}
          <rect x="4" y="5" width="4" height="4" fill="#EC4899" />
          <rect x="16" y="5" width="4" height="4" fill="#EC4899" />
          <rect x="8" y="9" width="8" height="8" fill="#A21CAF" />
          <rect x="10" y="11" width="4" height="4" fill="#FDE047" />
        </g>
      );
    case 'en_chaos_decree':
      return (
        <g>
          {/* God-Seed Collapse Monolith */}
          <rect x="9" y="3" width="6" height="16" fill="#C026D3" />
          <rect x="6" y="7" width="12" height="8" fill="#701A75" />
          <rect x="10" y="8" width="4" height="6" fill="#F43F5E" />
          <rect x="11" y="9" width="2" height="4" fill="#FFFFFF" />
        </g>
      );

    // ===== EARTH =====
    case 'en_earth_slam':
      return (
        <g>
          {/* Tectonic Falling Boulder Slam */}
          <rect x="6" y="4" width="12" height="9" fill="#92400E" />
          <rect x="8" y="6" width="8" height="5" fill="#D97706" />
          <rect x="4" y="15" width="16" height="4" fill="#F59E0B" />
          <rect x="3" y="18" width="5" height="2" fill="#FDE68A" />
          <rect x="16" y="18" width="5" height="2" fill="#FDE68A" />
        </g>
      );
    case 'en_earth_shards':
      return (
        <g>
          {/* Twin Jagged Basalt Shards */}
          <rect x="4" y="13" width="4" height="6" fill="#78350F" />
          <rect x="6" y="9" width="4" height="5" fill="#D97706" />
          <rect x="8" y="6" width="3" height="4" fill="#FDE68A" />
          <rect x="12" y="12" width="4" height="7" fill="#92400E" />
          <rect x="14" y="8" width="4" height="5" fill="#F59E0B" />
          <rect x="16" y="5" width="3" height="4" fill="#FFFFFF" />
        </g>
      );
    case 'en_earth_sunder':
      return (
        <g>
          {/* Seismic Split-Rock Shield Fracture */}
          <rect x="5" y="5" width="5" height="12" fill="#B45309" />
          <rect x="14" y="5" width="5" height="12" fill="#D97706" />
          <rect x="11" y="3" width="2" height="18" fill="#FDE047" />
          <rect x="9" y="9" width="6" height="3" fill="#FFFFFF" />
        </g>
      );
    case 'en_earth_aegis':
      return (
        <g>
          {/* Interlocking Stone Monolith Plate */}
          <rect x="5" y="4" width="14" height="15" fill="#451A03" />
          <rect x="7" y="6" width="10" height="11" fill="#D97706" />
          <rect x="9" y="8" width="6" height="7" fill="#FBBF24" />
          <rect x="11" y="9" width="2" height="5" fill="#FEF3C7" />
        </g>
      );
    case 'en_earth_thorns':
      return (
        <g>
          {/* Jagged Bedrock Quartz Spikes */}
          <rect x="5" y="11" width="14" height="8" fill="#78350F" />
          <rect x="7" y="5" width="2" height="6" fill="#FDE047" />
          <rect x="11" y="3" width="2" height="8" fill="#FFFFFF" />
          <rect x="15" y="5" width="2" height="6" fill="#FDE047" />
          <rect x="8" y="13" width="8" height="4" fill="#FB7185" />
        </g>
      );
    case 'en_earth_quake':
      return (
        <g>
          {/* Faultline Shockwave Pillar */}
          <rect x="9" y="3" width="6" height="11" fill="#F59E0B" />
          <rect x="10" y="5" width="4" height="7" fill="#FEF08A" />
          <rect x="3" y="15" width="18" height="4" fill="#B45309" />
          <rect x="5" y="16" width="14" height="2" fill="#FDE047" />
        </g>
      );

    default:
      return (
        <g>
          <rect x="7" y="7" width="10" height="10" fill={rim} />
          <rect x="10" y="10" width="4" height="4" fill={accent} />
        </g>
      );
  }
}

export const EnemySkillLogo: React.FC<EnemySkillLogoProps> = ({ skill, size = 28 }) => {
  const pal = ELEMENT_FRAME[skill.element] ?? ELEMENT_FRAME.Shadow;
  const ringColor = skill.isHeavy ? '#FBBF24' : pal.rim;

  return (
    <span
      className="relative inline-flex items-center justify-center rounded-lg bg-[#080B12] border-2 shrink-0 shadow"
      style={{
        width: size,
        height: size,
        borderColor: ringColor,
        backgroundColor: pal.bg,
        boxShadow: `inset 0 0 0 1px ${pal.inner}`,
      }}
    >
      <svg
        width={size - 4}
        height={size - 4}
        viewBox="0 0 24 24"
        shapeRendering="crispEdges"
        className="pixelated"
      >
        <rect x="2" y="2" width="20" height="20" fill={pal.inner} opacity="0.55" />
        {renderEnemySkillPixels(skill, pal.accent, pal.rim)}
      </svg>
      {(skill.selfBuff || skill.applyDebuff) && (
        <span
          className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-xs border border-[#080B12]"
          style={{ backgroundColor: skill.applyDebuff?.color ?? skill.selfBuff?.color ?? ringColor }}
        />
      )}
    </span>
  );
};

export interface UniqueMechanicLogoProps {
  mechanicId: string;
  color: string;
  size?: number;
}

export const UniqueMechanicLogo: React.FC<UniqueMechanicLogoProps> = ({
  mechanicId,
  color,
  size = 28,
}) => {
  const renderMechanicPixels = () => {
    switch (mechanicId) {
      case 'tidal_undertow':
        return (
          <g>
            {/* Trident & Abyssal Swell */}
            <rect x="11" y="3" width="2" height="14" fill="#BAE6FD" />
            <rect x="7" y="4" width="2" height="6" fill="#38BDF8" />
            <rect x="15" y="4" width="2" height="6" fill="#38BDF8" />
            <rect x="7" y="8" width="10" height="2" fill="#7DD3FC" />
            <rect x="4" y="16" width="16" height="4" fill="#0284C7" />
          </g>
        );
      case 'permafrost_ward':
        return (
          <g>
            {/* Glacial Hex Bastion */}
            <rect x="6" y="4" width="12" height="16" fill="#312E81" />
            <rect x="8" y="6" width="8" height="12" fill="#818CF8" />
            <rect x="10" y="8" width="4" height="8" fill="#E0F2FE" />
            <rect x="4" y="10" width="16" height="4" fill="#38BDF8" opacity="0.7" />
          </g>
        );
      case 'liturgical_choir':
        return (
          <g>
            {/* Cathedral Bell / Chalice Crest */}
            <rect x="9" y="4" width="6" height="3" fill="#E9D5FF" />
            <rect x="7" y="7" width="10" height="7" fill="#A855F7" />
            <rect x="5" y="14" width="14" height="3" fill="#C084FC" />
            <rect x="11" y="17" width="2" height="3" fill="#FDE047" />
          </g>
        );
      case 'warlord_bastion':
        return (
          <g>
            {/* Iron Spiked War-Helm */}
            <rect x="5" y="8" width="14" height="10" fill="#9A3412" />
            <rect x="7" y="4" width="2" height="4" fill="#FBBF24" />
            <rect x="11" y="3" width="2" height="5" fill="#FDE047" />
            <rect x="15" y="4" width="2" height="4" fill="#FBBF24" />
            <rect x="8" y="11" width="8" height="4" fill="#F97316" />
          </g>
        );
      case 'abyssal_eclipse':
        return (
          <g>
            {/* Crimson Eclipse Ring */}
            <rect x="6" y="5" width="12" height="14" fill="#881337" />
            <rect x="8" y="7" width="8" height="10" fill="#F43F5E" />
            <rect x="10" y="9" width="4" height="6" fill="#0B0E14" />
            <rect x="11" y="4" width="2" height="16" fill="#FECDD3" opacity="0.7" />
          </g>
        );
      case 'chaos_singularity':
        return (
          <g>
            {/* Chaos Star Core */}
            <rect x="11" y="2" width="2" height="20" fill="#F0ABFC" />
            <rect x="2" y="11" width="20" height="2" fill="#F0ABFC" />
            <rect x="7" y="7" width="10" height="10" fill="#701A75" />
            <rect x="9" y="9" width="6" height="6" fill="#090D16" />
            <rect x="11" y="11" width="2" height="2" fill="#FFFFFF" />
          </g>
        );
      case 'tectonic_bulwark':
        return (
          <g>
            {/* Interlocking Bastion Monolith Shield */}
            <rect x="5" y="4" width="14" height="16" fill="#78350F" />
            <rect x="7" y="6" width="10" height="12" fill="#D97706" />
            <rect x="10" y="8" width="4" height="8" fill="#FDE047" />
            <rect x="8" y="11" width="8" height="2" fill="#FDE047" />
          </g>
        );
      case 'void_fault':
        return (
          <g>
            {/* Cracked Ironvein Void Rift */}
            <rect x="6" y="4" width="12" height="16" fill="#3B0764" />
            <rect x="10" y="3" width="4" height="18" fill="#A855F7" />
            <rect x="4" y="10" width="16" height="4" fill="#7E22CE" />
            <rect x="10" y="10" width="4" height="4" fill="#F0ABFC" />
          </g>
        );
      case 'solar_crucible':
        return (
          <g>
            {/* Sunforge Blazing Anvil Flame */}
            <rect x="9" y="3" width="6" height="5" fill="#FDE047" />
            <rect x="6" y="8" width="12" height="7" fill="#EA580C" />
            <rect x="4" y="15" width="16" height="5" fill="#7C2D12" />
            <rect x="9" y="10" width="6" height="4" fill="#FEF08A" />
          </g>
        );
      case 'canyon_ambush':
        return (
          <g>
            {/* Twin Strait-Breaker Shadow Blades */}
            <rect x="5" y="4" width="4" height="14" fill="#6366F1" />
            <rect x="15" y="4" width="4" height="14" fill="#818CF8" />
            <rect x="8" y="9" width="8" height="5" fill="#1E1B4B" />
            <rect x="10" y="10" width="4" height="3" fill="#F43F5E" />
          </g>
        );
      case 'split_mesa_cataclysm':
        return (
          <g>
            {/* Cleaved Twin Mesa Peaks & Amber Core */}
            <rect x="4" y="5" width="6" height="15" fill="#78350F" />
            <rect x="14" y="5" width="6" height="15" fill="#78350F" />
            <rect x="6" y="7" width="3" height="11" fill="#F59E0B" />
            <rect x="15" y="7" width="3" height="11" fill="#F59E0B" />
            <rect x="10" y="8" width="4" height="9" fill="#FDE047" />
          </g>
        );
      case 'commanders_banner':
      default:
        return (
          <g>
            {/* Golden War Standard */}
            <rect x="5" y="3" width="2" height="18" fill="#E2E8F0" />
            <rect x="7" y="4" width="12" height="9" fill="#D97706" />
            <rect x="9" y="6" width="8" height="5" fill="#FDE047" />
            <rect x="12" y="7" width="2" height="3" fill="#78350F" />
          </g>
        );
    }
  };

  return (
    <span
      className="inline-flex items-center justify-center rounded-lg bg-[#090D16] border-2 shrink-0"
      style={{ width: size, height: size, borderColor: color }}
    >
      <svg
        width={size - 4}
        height={size - 4}
        viewBox="0 0 24 24"
        shapeRendering="crispEdges"
        className="pixelated"
      >
        {renderMechanicPixels()}
      </svg>
    </span>
  );
};
