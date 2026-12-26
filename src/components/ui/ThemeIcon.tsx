const rays = [0, 45, 90, 135, 180, 225, 270, 315];

/**
 * One drawing for both themes. In the dark theme a sun; in the light theme a
 * shadow slides over the disc, the rays fold in and the stars come out.
 * The states live in globals.css and follow the `dark` class.
 */
export default function ThemeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="1.15em"
      height="1.15em"
      fill="currentColor"
      aria-hidden="true"
      className="theme-icon"
    >
      <mask
        id="theme-icon-shadow"
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="24"
        height="24"
      >
        <rect width="24" height="24" fill="#fff" />
        <circle
          className="theme-icon-bite"
          cx="16.5"
          cy="8"
          r="8"
          fill="#000"
        />
      </mask>
      <g mask="url(#theme-icon-shadow)">
        <circle className="theme-icon-disc" cx="12" cy="12" r="10" />
      </g>
      <g
        className="theme-icon-rays"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      >
        {rays.map((angle) => (
          <path
            key={angle}
            d="M12 1.6v2.6"
            transform={`rotate(${angle} 12 12)`}
          />
        ))}
      </g>
      <path
        className="theme-icon-star"
        d="M15.5 6.2c.4 2 1.1 2.7 3.1 3.1-2 .4-2.7 1.1-3.1 3.1-.4-2-1.1-2.7-3.1-3.1 2-.4 2.7-1.1 3.1-3.1Z"
      />
      <path
        className="theme-icon-star theme-icon-star-late"
        d="M20.3 1.8c.25 1.25.7 1.7 1.95 1.95-1.25.25-1.7.7-1.95 1.95-.25-1.25-.7-1.7-1.95-1.95 1.25-.25 1.7-.7 1.95-1.95Z"
      />
    </svg>
  );
}
