export default function Icon({ name, size = 16, stroke = 1.8, style }) {
  const props = {
    width: size, height: size, viewBox: "0 0 24 24",
    fill: "none", stroke: "currentColor", strokeWidth: stroke,
    strokeLinecap: "round", strokeLinejoin: "round", style
  };
  const paths = {
    upload:  <><path d="M12 16V4"/><path d="M7 9l5-5 5 5"/><path d="M4 20h16"/></>,
    link:    <><path d="M10 14a4 4 0 0 1 0-5.6l2.8-2.8a4 4 0 1 1 5.6 5.6L17 12.6"/><path d="M14 10a4 4 0 0 1 0 5.6l-2.8 2.8a4 4 0 1 1-5.6-5.6L7 11.4"/></>,
    code:    <><path d="M9 8l-5 4 5 4"/><path d="M15 8l5 4-5 4"/></>,
    play:    <><path d="M6 4l14 8-14 8V4z" fill="currentColor" stroke="none"/></>,
    pause:   <><rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/></>,
    step:    <><path d="M5 4v16"/><path d="M9 12l10-8v16z" fill="currentColor" stroke="none"/></>,
    reset:   <><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></>,
    search:  <><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></>,
    zoomIn:  <><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/><path d="M11 8v6M8 11h6"/></>,
    zoomOut: <><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/><path d="M8 11h6"/></>,
    fit:     <><path d="M4 9V4h5"/><path d="M20 9V4h-5"/><path d="M4 15v5h5"/><path d="M20 15v5h-5"/></>,
    x:       <><path d="M6 6l12 12M18 6L6 18"/></>,
    tree:    <><circle cx="12" cy="4" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M12 6v4M12 10l-6 6M12 10l6 6"/></>,
    sliders: <><path d="M4 7h9"/><path d="M17 7h3"/><path d="M4 17h3"/><path d="M11 17h9"/><circle cx="15" cy="7" r="2" fill="white"/><circle cx="7" cy="17" r="2" fill="white"/></>,
    info:    <><circle cx="12" cy="12" r="9"/><path d="M12 8h.01"/><path d="M11 12h1v5h1"/></>,
    copy:    <><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></>,
    check:   <><path d="M5 12l5 5L20 7"/></>,
    sparkle: <><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/></>,
    spinner: <><path d="M12 3a9 9 0 1 0 9 9" opacity="0.3"/><path d="M12 3a9 9 0 0 1 9 9"/></>,
  };
  return <svg {...props}>{paths[name]}</svg>;
}
