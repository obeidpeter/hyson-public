import "./globals.css";
import "./upgrade.css";
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="en-GB"><head><link rel="preload" href="/font.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/><link rel="icon" href="/favicon.svg"/><meta name="robots" content="noindex,nofollow,noarchive"/></head><body>{children}</body></html>
}
