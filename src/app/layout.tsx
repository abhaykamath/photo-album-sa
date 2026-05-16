import type { Metadata } from 'next'
import { Caveat, Plus_Jakarta_Sans, Geist } from 'next/font/google'
import './globals.css'
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const jakarta = Plus_Jakarta_Sans({
  variable: '--font-jakarta',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
})

const caveat = Caveat({
  variable: '--font-caveat',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
})

export const metadata: Metadata = {
  title: 'S & A — Our Little Album',
  description: 'A collection of our favorite moments together.',
  openGraph: {
    title: 'S & A — Our Little Album',
    description: 'A collection of our favorite moments together.',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={cn(jakarta.variable, caveat.variable, "font-sans", geist.variable)}>
      <body
        className="flex flex-col min-h-screen antialiased"
        style={{ fontFamily: 'var(--font-jakarta), sans-serif', backgroundColor: 'var(--cream)' }}
      >
        <div className="flex flex-col flex-1">
          {children}
        </div>
        <footer
          className="relative z-10 text-center py-8 text-gray-300"
          style={{ fontFamily: 'var(--font-caveat)', fontSize: '1.1rem' }}
        >
          made by cutu, for munnu 💕
        </footer>
      </body>
    </html>
  )
}
