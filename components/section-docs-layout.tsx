'use client';

import type { SectionNavigation } from '@/lib/section-navigation';
import { SidebarBrand } from '@/components/sidebar/sidebar-chrome';
import {
  FileNavigationFolder,
  FileNavigationPageTreeItem,
  FileNavigationProvider,
  FileNavigationSeparator,
} from '@/components/sidebar/file-navigation';
import type { Root } from 'fumadocs-core/page-tree';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import type { ReactNode } from 'react';
import styles from './section-docs-layout.module.scss';

type SectionDocsLayoutProps = {
  children: ReactNode;
  containerClassName: string;
  sectionLabel: string;
  sectionNavigation: SectionNavigation;
  tree: Root;
};

type RootDocsLayoutProps = Pick<
  SectionDocsLayoutProps,
  'children' | 'containerClassName' | 'tree'
>;

export function RootDocsLayout({
  children,
  containerClassName,
  tree,
}: RootDocsLayoutProps) {
  return (
    <DocsLayout
      tree={tree}
      nav={{
        enabled: false,
        title: ({ className }) => (
          <SidebarBrand className={className} sectionLabel="Все разделы" />
        ),
      }}
      sidebar={{
        className: styles.desktopSidebar,
        collapsible: true,
      }}
      themeSwitch={{ enabled: false }}
      searchToggle={{ enabled: true }}
      containerProps={{ className: containerClassName }}
    >
      {children}
    </DocsLayout>
  );
}

export function SectionDocsLayout({
  children,
  containerClassName,
  sectionLabel,
  sectionNavigation,
  tree,
}: SectionDocsLayoutProps) {
  return (
    <FileNavigationProvider
      navigation={sectionNavigation}
      variant="desktop"
    >
      <DocsLayout
        key={sectionNavigation.section}
        tree={tree}
        nav={{
          enabled: false,
          title: ({ className }) => (
            <SidebarBrand className={className} sectionLabel={sectionLabel} />
          ),
        }}
        sidebar={{
          className: styles.desktopSidebar,
          collapsible: true,
          components: {
            Item: FileNavigationPageTreeItem,
            Folder: FileNavigationFolder,
            Separator: FileNavigationSeparator,
          },
        }}
        themeSwitch={{ enabled: false }}
        searchToggle={{ enabled: true }}
        containerProps={{ className: containerClassName }}
      >
        {children}
      </DocsLayout>
    </FileNavigationProvider>
  );
}
