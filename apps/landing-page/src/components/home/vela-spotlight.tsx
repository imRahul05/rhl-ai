import { FirstLaunchHelpLink } from '@/components/vela/first-launch/first-launch-help-link';
import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { VELA, VELA_FEATURES, velaSummary, type VelaSizeText } from '@/content/vela';
import { IsoVela } from './iso-vela';
import { ProductSpotlight } from './product-spotlight';

export interface VelaSpotlightProps {
  readonly sizes: VelaSizeText;
}

/** Newest headline features first, then the original anchors. */
const SPOTLIGHT_TAGS: readonly string[] = [
  'On Hover',
  'System Stats',
  'Adapters',
  'Approvals',
  'Notch',
];
const SPOTLIGHT_FEATURES = SPOTLIGHT_TAGS.flatMap((tag) => {
  const feature = VELA_FEATURES.find((item) => item.tag === tag);
  return feature ? [feature] : [];
});

/** Home-page spotlight for Vela, the native macOS notch companion. */
export function VelaSpotlight({ sizes }: VelaSpotlightProps): React.JSX.Element {
  return (
    <ProductSpotlight
      titleId="vela-title"
      index="04"
      kicker="Also built"
      icon={
        <Image
          src={VELA.logo}
          alt="Vela macOS app icon"
          width={32}
          height={32}
          className="size-8 rounded-lg ring-1 ring-border"
        />
      }
      name={VELA.name}
      tagline={VELA.tagline}
      summary={velaSummary(sizes)}
      features={SPOTLIGHT_FEATURES}
      featureTagWidthClass="grid-cols-[6.25rem_1fr]"
      downloadSlug="vela"
      downloadLabel="Download Vela.dmg — free"
      detailsHref="/products/vela"
      detailsLabel="How it works"
      secondaryAction={
        <>
        <Link
          href="/products/vela/demo"
          className="link-line inline-flex items-center gap-1.5 px-2 pb-0.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
          Live Notch Demo
        </Link>
        <FirstLaunchHelpLink className="link-line px-2 pb-0.5 text-sm text-muted-foreground transition-colors hover:text-foreground" />
        </>
      }
      footnote={`Free · ${sizes.dmg} DMG · ${VELA.platform} · source-available`}
      illustration={<IsoVela dmgLabel={sizes.dmg} />}
    />
  );
}
