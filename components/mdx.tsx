import type { InferPageType } from 'fumadocs-core/source';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import defaultMdxComponents, { createRelativeLink } from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import { ApiEndpointPage } from './api-reference';
import { DocGif, DocMedia, DocVideo } from './docs-media';
import {
  DocBadge,
  DocFeatureCard,
  DocFeatureGrid,
  DocIntro,
  DocNote,
  DocStat,
  DocStats,
  DocStep,
  DocSteps,
} from './docs-shared';
import { source } from '@/lib/source';

type DocPage = InferPageType<typeof source>;

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    ApiEndpointPage,
    DocBadge,
    DocFeatureCard,
    DocFeatureGrid,
    DocGif,
    DocIntro,
    DocMedia,
    DocNote,
    DocStat,
    DocStats,
    DocStep,
    DocSteps,
    DocVideo,
    Tab,
    Tabs,
    img: ({ src, alt, width, height, ...rest }) => {
      const resolved =
        typeof src === 'object' && src !== null && 'src' in src
          ? (src as { src: string; width?: number; height?: number })
          : null;
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          loading="lazy"
          decoding="async"
          src={resolved ? resolved.src : (src as string | undefined)}
          width={width ?? resolved?.width}
          height={height ?? resolved?.height}
          alt={typeof alt === 'string' ? alt : ''}
          {...rest}
        />
      );
    },
    ...components,
  } satisfies MDXComponents;
}

export function mdxComponents(page: DocPage) {
  return getMDXComponents({
    a: createRelativeLink(source, page, defaultMdxComponents.a),
  });
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
