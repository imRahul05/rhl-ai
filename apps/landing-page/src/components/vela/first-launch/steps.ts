export const FIRST_LAUNCH_COMMAND =
  'xattr -dr com.apple.quarantine /Applications/Vela.app && open /Applications/Vela.app';

export const FIRST_LAUNCH_WHY =
  'Vela is open-source and not yet notarized by Apple, so macOS asks you to confirm it once. This is a one-time step.';

export interface FirstLaunchStep {
  readonly id: 'install' | 'blocked' | 'allow' | 'running';
  readonly title: string;
  readonly body: string;
}

export const FIRST_LAUNCH_STEPS: readonly FirstLaunchStep[] = [
  {
    id: 'install',
    title: 'Drag Vela into Applications',
    body: 'Open Vela.dmg, then drag Vela onto the Applications folder.',
  },
  {
    id: 'blocked',
    title: 'Open Vela, then click Done',
    body: 'macOS says “Vela.app” Not Opened. That is expected. Click Done, not Move to Bin.',
  },
  {
    id: 'allow',
    title: 'Allow it in System Settings',
    body: 'Open System Settings, then Privacy & Security. Scroll to “Vela” was blocked, click Open Anyway, and confirm with Touch ID or your password.',
  },
  {
    id: 'running',
    title: 'Vela starts in your notch',
    body: 'The notch appears at the top of your screen. Press ⌃⌥Space to expand it.',
  },
];
