import React from 'react';
import { BackLink, Eyebrow, IndexShell, PageHeading } from '../photos/PhotoStyles';

export default function NotFound() {
  return (
    <IndexShell>
      <Eyebrow>404</Eyebrow>
      <PageHeading>Page not found</PageHeading>
      <BackLink to="/">← Back to home</BackLink>
    </IndexShell>
  );
}
