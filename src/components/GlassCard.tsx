import type {ReactNode} from 'react';

function GlassCard({ children }: { children: ReactNode }) {
  return (
    <div className="shadow-lg backdrop-blur-lg bg-white/75 rounded px-4 py-3">
      {children}
    </div>
  );
}

export default GlassCard;
