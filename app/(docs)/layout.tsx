import { DocHeader } from '@/components/header/header';
import { getSections } from '@/lib/source';
import type { ReactNode } from 'react';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <DocHeader
        sectionsByLocale={{
          en: getSections('en'),
          ru: getSections('ru'),
        }}
      />
      {children}
    </>
  );
}
