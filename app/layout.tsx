import type { Metadata } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";
const sans=DM_Sans({variable:"--font-sans",subsets:["latin"]});
const serif=Playfair_Display({variable:"--font-serif",subsets:["latin"],style:["normal","italic"]});
export const metadata:Metadata={title:"Coherta — LinkedIn intelligence, made personal",description:"See what resonates, who's listening, and how your influence grows across your personal and company LinkedIn profiles.",icons:{icon:"/favicon.svg"}};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){return <html lang="en"><body className={`${sans.variable} ${serif.variable}`}>{children}</body></html>}
