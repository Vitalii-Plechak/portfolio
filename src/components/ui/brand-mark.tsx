import { useId } from "react";

export const FOLD_PATH =
  "M568.5 255.0 L567.8 255.5 L567.8 256.2 L576.8 276.0 L581.0 284.0 L611.0 347.2 L616.0 361.0 L619.0 374.8 L620.0 383.5 L620.2 393.2 L619.0 407.5 L617.5 415.8 L615.2 424.2 L610.8 436.8 L601.5 455.2 L601.2 457.8 L602.2 458.0 L616.2 446.8 L647.5 425.8 L656.5 418.8 L662.5 412.8 L667.8 406.0 L673.5 395.5 L676.8 385.5 L678.2 374.5 L678.8 315.5 L678.0 311.2 L676.0 308.2 L676.0 280.0 L675.0 279.0 L594.2 278.8 L589.2 276.5 L584.8 273.0 L579.0 266.5 L572.5 256.0 L571.2 255.0Z";

export const FOLD_BOX = { x: 566, y: 254, width: 114, height: 206 };

export const FOLD_EDGE_PATH = "M666 281 H678 V380 H666 Z";

const FOLD_SHADOW_PATH = "M596 281 C628 281 650 284 664 297 C673 307 677 320 678 345 L678 281 Z";

export const MONOGRAM_PATH =
  "M233.8 183.5 L233.0 184.2 L233.2 186.5 L263.8 251.0 L267.8 258.5 L342.8 415.2 L490.2 717.8 L496.2 726.8 L505.5 736.2 L512.8 741.5 L523.2 746.5 L532.2 748.8 L540.2 749.2 L674.0 749.2 L675.2 748.8 L676.2 747.2 L676.5 728.0 L676.2 595.8 L677.5 587.5 L679.5 581.0 L682.5 574.8 L686.8 568.8 L692.2 563.2 L699.2 558.2 L705.2 555.5 L712.2 553.5 L720.5 552.5 L775.2 552.5 L799.5 550.2 L818.5 546.2 L833.8 541.5 L845.5 536.8 L858.2 530.5 L871.5 522.8 L883.0 514.8 L895.5 504.0 L907.8 491.5 L917.5 479.2 L926.2 466.0 L935.2 449.2 L941.2 435.0 L946.0 420.2 L949.8 403.8 L952.2 383.8 L952.8 371.5 L952.2 353.5 L951.0 341.5 L948.2 325.8 L944.0 309.8 L937.0 291.0 L932.8 282.0 L924.0 266.5 L914.2 252.8 L906.8 243.8 L897.0 234.0 L883.8 222.5 L871.5 214.0 L856.0 204.8 L845.0 199.2 L831.2 193.8 L807.0 187.0 L797.8 185.2 L783.5 183.5 L772.0 182.8 L543.5 182.8 L536.8 183.2 L536.0 184.2 L536.5 186.8 L565.8 249.0 L566.0 252.5 L568.0 256.8 L569.2 257.8 L571.2 257.8 L572.8 259.0 L575.5 264.0 L581.2 272.0 L586.8 277.5 L590.5 280.0 L595.5 281.8 L675.0 281.8 L676.2 282.8 L676.5 304.2 L677.0 303.5 L677.5 296.2 L677.5 284.0 L678.2 282.5 L680.0 281.5 L762.5 281.2 L773.8 282.8 L781.0 284.5 L790.5 288.0 L802.5 294.5 L812.2 302.0 L820.2 310.2 L827.2 319.8 L832.8 329.8 L837.0 341.8 L839.5 354.2 L840.0 358.5 L840.0 370.5 L839.0 379.0 L834.5 395.2 L829.2 406.5 L819.8 420.0 L811.5 428.5 L803.8 434.5 L796.0 439.2 L788.2 443.0 L780.0 446.0 L765.0 449.0 L745.8 449.5 L684.8 449.5 L674.5 450.5 L664.2 452.5 L652.0 456.2 L640.8 461.5 L629.2 469.2 L620.2 477.2 L612.2 487.0 L606.2 496.2 L600.5 509.2 L596.5 524.5 L595.2 536.5 L595.0 588.0 L595.2 596.8 L596.8 609.0 L595.5 610.8 L594.0 610.8 L589.8 607.0 L583.0 598.2 L579.0 592.0 L571.2 577.5 L399.2 213.0 L394.8 204.5 L391.2 199.5 L384.0 192.5 L377.0 188.0 L369.2 184.8 L360.0 183.0 L256.0 183.0Z";

export const BRAND_MARK_BOX = { x: 223, y: 173, width: 740, height: 586 };

export function BrandMark({ className }: { className?: string }) {
  const id = useId();
  const monogramGradientId = `${id}-monogram`;
  const foldGradientId = `${id}-fold`;
  const foldShadowGradientId = `${id}-fold-shadow`;

  return (
    <svg
      viewBox={`${BRAND_MARK_BOX.x} ${BRAND_MARK_BOX.y} ${BRAND_MARK_BOX.width} ${BRAND_MARK_BOX.height}`}
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={monogramGradientId} gradientUnits="userSpaceOnUse" x1="0" y1="183" x2="0" y2="749">
          <stop offset="0" style={{ stopColor: "var(--mark-monogram-top)" }} />
          <stop offset="1" style={{ stopColor: "var(--mark-monogram-bottom)" }} />
        </linearGradient>
        <linearGradient id={foldGradientId} gradientUnits="userSpaceOnUse" x1="0" y1="280" x2="0" y2="440">
          <stop offset="0" style={{ stopColor: "var(--mark-fold-top)" }} />
          <stop offset="1" style={{ stopColor: "var(--mark-fold-bottom)" }} />
        </linearGradient>
        <linearGradient id={foldShadowGradientId} gradientUnits="userSpaceOnUse" x1="0" y1="281" x2="0" y2="345">
          <stop offset="0" style={{ stopColor: "var(--mark-fold-shadow)" }} />
          <stop offset="1" style={{ stopColor: "var(--mark-fold-shadow)" }} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path fill={`url(#${foldGradientId})`} d={FOLD_PATH} />
      <path fill={`url(#${foldGradientId})`} d={FOLD_EDGE_PATH} />
      <path fill={`url(#${foldShadowGradientId})`} d={FOLD_SHADOW_PATH} />
      <path fill={`url(#${monogramGradientId})`} fillRule="evenodd" d={MONOGRAM_PATH} />
    </svg>
  );
}
