
import React from 'react';

const MicIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    {...props}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m12 7.5v-1.5a6 6 0 0 0-6-6m-6 0a6 6 0 0 0 6 6m-6 0V7.5a6 6 0 0 1 6-6v1.5m0 0V5.25a6 6 0 0 0-6 6v1.5m6-7.5v3m0 0v3m0-3h.008m-3.008 0h.008m-3.008 0h.008m5.992 0h.008m-3.008 0h.008m-3.008 0h.008M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18Z"
    />
  </svg>
);

export default MicIcon;
