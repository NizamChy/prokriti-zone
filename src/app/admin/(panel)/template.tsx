/** Re-mounts on every admin page change, so each new page eases in instead of popping. */
export default function PanelTemplate({ children }: { children: React.ReactNode }) {
  return <div className="animate-page">{children}</div>;
}
