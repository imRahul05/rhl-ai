'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';

const FirstLaunchGuide = dynamic(() => import('./first-launch-guide'), { ssr: false });

/**
 * Opens the first-launch guide when any element marked `data-vela-guide` is clicked
 * (download buttons and "First launch help" links). It never calls preventDefault, so a
 * download link still starts its download. The guide code loads only on first open.
 */
export function FirstLaunchHost(): React.JSX.Element | null {
  const [open, setOpen] = React.useState<boolean>(false);

  React.useEffect(() => {
    function onClick(e: MouseEvent): void {
      const el = (e.target as Element | null)?.closest('[data-vela-guide]');
      if (el) setOpen(true);
    }
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return open ? <FirstLaunchGuide onClose={() => setOpen(false)} /> : null;
}
