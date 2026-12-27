import { ClerkProvider, Show, SignInButton, SignUpButton, UserButton } from '@clerk/nextjs'
import { Suspense } from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import './globals.css'
import ConvexClientProvider from '@/components/ConvexClientProvider'

export const metadata: Metadata = {
  title: 'Hamro Song Feedback',
  description: 'A listening workspace for sharing timestamped feedback on your music.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ClerkProvider>
          <header className="site-header">
            <Link className="brand" href="/" aria-label="Hamro Song Feedback home"><span className="brand-mark" aria-hidden="true" /><span className="brand-name">HAMRO SONG FEEDBACK</span></Link>
            <div className="header-account">
              <Suspense>
                <Show when="signed-out">
                  <SignInButton><button className="header-link">Sign in</button></SignInButton>
                  <SignUpButton><button className="header-signup">Create account</button></SignUpButton>
                </Show>
                <Show when="signed-in">
                  <UserButton appearance={{
                    variables: { colorPrimary: '#1ed760', colorBackground: '#181818', borderRadius: '8px' },
                    elements: {
                      userButtonPopoverCard: 'hamro-user-popover',
                      userButtonPopoverActionButton: 'hamro-user-action',
                      userButtonPopoverActionButtonText: 'hamro-user-action-text',
                      userPreviewMainIdentifier: 'hamro-user-name',
                      userPreviewSecondaryIdentifier: 'hamro-user-email',
                      userButtonPopoverFooter: 'hamro-user-footer',
                    },
                  }} />
                </Show>
              </Suspense>
            </div>
          </header>
          <ConvexClientProvider>{children}</ConvexClientProvider>
        </ClerkProvider>
      </body>
    </html>
  )
}
