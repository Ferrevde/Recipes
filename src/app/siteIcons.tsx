// Uniform ferquilex line-art pictograms (ferquilex-nav-template/icons.json):
// 24x24, fill none, stroke currentColor, stroke-width 1.8, round caps/joins.
function Pictogram({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export function HomeIcon() {
  return (
    <Pictogram>
      <path d="M4 11.2 12 4l8 7.2" />
      <path d="M6.2 9.4V20h11.6V9.4" />
      <path d="M9.8 20v-4.6a2.2 2.2 0 0 1 4.4 0V20" />
    </Pictogram>
  );
}

export function FitnessIcon() {
  return (
    <Pictogram>
      <path d="M7 8v8M17 8v8M4 10v4M20 10v4M7 12h10" />
    </Pictogram>
  );
}

export function HealthIcon() {
  return (
    <Pictogram>
      <path d="M12 20.2C7.2 16.4 4 13.3 4 9.8 4 7.2 5.9 5.2 8.2 5.2c1.5 0 3 .8 3.8 2.1.8-1.3 2.3-2.1 3.8-2.1 2.3 0 4.2 2 4.2 4.6 0 3.5-3.2 6.6-8 10.4Z" />
      <path d="M7 12h2.6l1.2-2.2 1.8 4 1.2-1.8H17" />
    </Pictogram>
  );
}

export function ChordsheetsIcon() {
  return (
    <Pictogram>
      <path d="M10 18.2V6l9-1.8v11" />
      <circle cx="7.4" cy="18.2" r="2.6" />
      <circle cx="16.4" cy="15.2" r="2.6" />
      <path d="M10 9.2l9-1.8" />
    </Pictogram>
  );
}

export function CommuteIcon() {
  return (
    <Pictogram>
      <circle cx="6" cy="17" r="3.4" />
      <circle cx="18" cy="17" r="3.4" />
      <path d="M6 17 10.2 9h4.6L18 17M10.2 9 8.8 6H6.4M14.8 9l-2.2 8" />
    </Pictogram>
  );
}

export function RecipesIcon() {
  return (
    <Pictogram>
      <path d="M4.5 17.5a7.5 7.5 0 0 1 15 0" />
      <path d="M3 20.2h18" />
      <path d="M12 10V8.2" />
      <circle cx="12" cy="6.4" r="1.3" />
    </Pictogram>
  );
}
