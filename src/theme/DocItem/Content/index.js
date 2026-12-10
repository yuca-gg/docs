// The classic theme's DocItem/Content, plus the page's front matter description as a lead under the title.
// Pages leave the H1 out of their markdown so the theme renders the title here, from the front matter.
import React from 'react';
import clsx from 'clsx';
import {ThemeClassNames} from '@docusaurus/theme-common';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import Heading from '@theme/Heading';
import MDXContent from '@theme/MDXContent';

export default function DocItemContent({children}) {
  const {metadata, frontMatter, contentTitle} = useDoc();
  const title = !frontMatter.hide_title && contentTitle === undefined ? metadata.title : null;
  return (
    <div className={clsx(ThemeClassNames.docs.docMarkdown, 'markdown')}>
      {title && (
        <header className="doc-header">
          <Heading as="h1">{title}</Heading>
          {frontMatter.description && <p className="doc-lead">{frontMatter.description}</p>}
        </header>
      )}
      <MDXContent>{children}</MDXContent>
    </div>
  );
}
