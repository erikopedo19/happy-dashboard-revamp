/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Column, Container, Head, Html, Img, Link, Preview, Row, Section, Text } from 'npm:@react-email/components@0.0.22'
import { emailTheme as t } from '../email-design.ts'

export const authStyles = {
  h1: { fontSize: '26px', lineHeight: '1.25', fontWeight: 600, color: t.ink, margin: '0 0 20px' },
  text: { fontSize: '15px', color: t.muted, lineHeight: '1.7', margin: '0 0 20px', overflowWrap: 'anywhere' as const },
  link: { color: t.accent, textDecoration: 'underline' },
  button: { backgroundColor: t.accent, color: t.onAccent, fontSize: '15px', fontWeight: 600, borderRadius: '6px', padding: '13px 22px', textDecoration: 'none', lineHeight: '22px' },
  footer: { fontSize: '12px', lineHeight: '1.6', color: t.muted, margin: '24px 0 0' },
  codeStyle: { fontFamily: 'Courier, monospace', fontSize: '28px', fontWeight: 600, color: t.ink, padding: '16px 0', margin: '0 0 20px', borderTop: `1px solid ${t.border}`, borderBottom: `1px solid ${t.border}` },
}

export function EmailFrame({ children, preview }: { children: React.ReactNode; preview: string }) {
  return <Html lang="en" dir="ltr">
    <Head /><Preview>{preview}</Preview>
    <Body style={{ margin: 0, backgroundColor: t.background, fontFamily: t.font, color: t.ink }}>
      <Section style={{ padding: '24px 12px' }}>
        <Container style={{ width: '100%', maxWidth: '520px', backgroundColor: t.surface, border: `1px solid ${t.border}`, borderRadius: '8px' }}>
          <Section style={{ padding: '28px 24px', borderBottom: `1px solid ${t.border}` }}>
            <Row><Column style={{ width: '36px' }}><Img src={t.logo} width="36" height="36" alt="" /></Column>
              <Column style={{ paddingLeft: '10px' }}><Link href="https://cutzioo.com" style={{ color: t.ink, fontSize: '22px', lineHeight: '30px', fontWeight: 700, textDecoration: 'none' }}>Cutzioo</Link></Column></Row>
          </Section>
          <Section style={{ padding: '28px 24px' }}>{children}</Section>
          <Section style={{ padding: '20px 24px', borderTop: `1px solid ${t.border}` }}>
            <Text style={{ ...authStyles.footer, margin: 0 }}><Link href="https://cutzioo.com" style={{ color: t.muted, textDecoration: 'none' }}>cutzioo.com</Link>{' · '}<Link href="mailto:hello@cutzioo.com" style={{ color: t.muted, textDecoration: 'none' }}>hello@cutzioo.com</Link></Text>
          </Section>
        </Container>
      </Section>
    </Body>
  </Html>
}