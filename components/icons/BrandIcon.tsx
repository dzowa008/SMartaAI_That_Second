import React from 'react';

const BrandIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M12 2.25C6.615 2.25 2.25 6.615 2.25 12C2.25 17.385 6.615 21.75 12 21.75C17.385 21.75 21.75 17.385 21.75 12C21.75 6.615 17.385 2.25 12 2.25Z" fill="url(#paint0_linear_1_2)"/>
    <path d="M12 7.5C11.5875 7.5 11.25 7.8375 11.25 8.25V11.25H8.25C7.8375 11.25 7.5 11.5875 7.5 12C7.5 12.4125 7.8375 12.75 8.25 12.75H11.25V15.75C11.25 16.1625 11.5875 16.5 12 16.5C12.4125 16.5 12.75 16.1625 12.75 15.75V12.75H15.75C16.1625 12.75 16.5 12.4125 16.5 12C16.5 11.5875 16.1625 11.25 15.75 11.25H12.75V8.25C12.75 7.8375 12.4125 7.5 12 7.5Z" fill="white"/>
    <defs>
      <linearGradient id="paint0_linear_1_2" x1="2.25" y1="12" x2="21.75" y2="12" gradientUnits="userSpaceOnUse">
        <stop stopColor="#F472B6"/>
        <stop offset="1" stopColor="#A78BFA"/>
      </linearGradient>
    </defs>
  </svg>
);

export default BrandIcon;
