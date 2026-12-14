import React from 'react';

/**
 * Global keyframes and the reduced-motion escape hatch.
 * Rendered once from _app so every section can use the same animation names.
 */
export default function SiteAnimations() {
  return (
    <style jsx global>{`
      @keyframes we2Float {
        0%,
        100% {
          transform: translateY(0);
        }
        50% {
          transform: translateY(-12px);
        }
      }

      @keyframes we2Glow {
        0%,
        100% {
          opacity: 0.55;
          transform: scale(1);
        }
        50% {
          opacity: 0.9;
          transform: scale(1.08);
        }
      }

      @keyframes we2Rise {
        from {
          opacity: 0;
          transform: translateY(14px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      .we2-float {
        animation: we2Float 7s ease-in-out infinite;
      }

      .we2-glow {
        animation: we2Glow 9s ease-in-out infinite;
      }

      @media (prefers-reduced-motion: reduce) {
        .we2-float,
        .we2-glow {
          animation: none !important;
        }
        *,
        *::before,
        *::after {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
          scroll-behavior: auto !important;
        }
      }
    `}</style>
  );
}
