import { estedad } from "next-persian-fonts/estedad";
import "./globals.css";
import { Toaster } from "sonner";

export const metadata = {
  title: "47061020",
  other: {
    enamad: "47061020",
  },
};
export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl" className={`${estedad.className} antialiased`}>
      <body className="min-h-screen flex flex-col">
        {children}
        <Toaster
          position="top-center"
          richColors
          closeButton
          duration={4000}
          dir="rtl"
          theme="light"
        />
      </body>
    </html>
  );
}
