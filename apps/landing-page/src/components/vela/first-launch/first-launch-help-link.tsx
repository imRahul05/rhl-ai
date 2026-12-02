'use client';

import * as React from 'react';

export interface FirstLaunchHelpLinkProps {
  className?: string;
  children?: React.ReactNode;
}

/** Opens the first-launch guide without downloading anything. */
export function FirstLaunchHelpLink({
  className = 'link-line text-sm text-muted-foreground transition-colors hover:text-foreground',
  children = 'First launch help',
}: FirstLaunchHelpLinkProps): React.JSX.Element {
  return (
    <button type="button" data-vela-guide="help" className={className}>
      {children}
    </button>
  );
}
