/**
 * RankAnimatedIcon
 *
 * Purpose:
 * Renders distinct, GPU-composited animated SVG icons for the top 3 leaderboard
 * ranks: #1 Living Fire Flame, #2 Charging Electric Surge (pushing for #1),
 * and #3 Radiant Twinkling Star. All animations pause under prefers-reduced-motion.
 *
 * Reused In:
 * LandingLeaderboard.jsx, LeaderboardPodium.jsx, LeaderboardTable.jsx
 *
 * Key Props:
 * `rank` (1 | 2 | 3), `className` (string)
 */
export default function RankAnimatedIcon({ rank, className = 'h-4 w-4' }) {
  if (rank === 1) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        focusable="false"
        className={`rank-icon-fire shrink-0 ${className}`}
      >
        <path
          className="rank-flame-outer"
          fill="#F97316"
          d="M12.4 2.2c.6 2.7-.8 4.4-2.1 5.9-1.5 1.7-3.3 3.7-3.3 6.7a5 5 0 0 0 10 0c0-2.5-1.1-4.7-2.6-6.3-.3 1.4-1.1 2.2-2.2 2.6.9-2.2 1.1-5.8.2-8.9Z"
        />
        <path
          className="rank-flame-inner"
          fill="#FDE047"
          d="M12 10.2c-.8 1.5-2.3 2.7-2.3 4.7a2.3 2.3 0 0 0 4.6 0c0-1.6-.9-3-2.3-4.7Z"
        />
        <circle className="rank-ember-dot" cx="8.2" cy="5.8" r="1" fill="#FDBA74" />
        <circle className="rank-ember-dot-alt" cx="16.2" cy="4.8" r="0.9" fill="#FEF08A" />
      </svg>
    )
  }

  if (rank === 2) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        focusable="false"
        className={`rank-icon-charge shrink-0 ${className}`}
      >
        <path
          className="rank-charge-bolt"
          fill="#38BDF8"
          stroke="#E0F2FE"
          strokeWidth="0.9"
          strokeLinejoin="round"
          d="M13.3 2.5 5.8 13h5.4l-1.3 8.5L18.2 11h-5.4l.5-8.5Z"
        />
        <path
          className="rank-charge-arrow"
          stroke="#7DD3FC"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M17.5 6.8 19.5 4.8 21.5 6.8"
        />
      </svg>
    )
  }

  if (rank === 3) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        focusable="false"
        className={`rank-icon-star shrink-0 ${className}`}
      >
        <path
          className="rank-star-core"
          fill="#C084FC"
          stroke="#F5D0FE"
          strokeWidth="0.9"
          strokeLinejoin="round"
          d="M12 2.8 14.5 9.2 21 11.7l-6.5 2.5L12 20.6l-2.5-6.4L3 11.7l6.5-2.5L12 2.8Z"
        />
        <circle className="rank-star-glint" cx="18.6" cy="5.4" r="1.2" fill="#FDE68A" />
        <circle className="rank-star-glint-alt" cx="5.4" cy="18.2" r="0.9" fill="#E9D5FF" />
      </svg>
    )
  }

  return null
}
