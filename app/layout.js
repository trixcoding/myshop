import { estedad } from "next-persian-fonts/estedad";
import "./globals.css";
import { Toaster } from "sonner";

export const metadata = {
  title: "47061020",
  other: {
    enamad: "47061020",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#5B202A",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${estedad.className} antialiased scroll-smooth`}
    >
      <body className="flex min-h-dvh flex-col overflow-x-clip">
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
