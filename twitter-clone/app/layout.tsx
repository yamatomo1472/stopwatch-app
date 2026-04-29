import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "MiniX",
  description: "シンプルなつぶやきアプリ",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>
        <header className="header">
          <Link href="/" className="logo">
            MiniX
          </Link>
          <nav>
            <Link href="/login">ログイン</Link>
            <Link href="/signup">新規登録</Link>
          </nav>
        </header>
        <main className="main">{children}</main>
      </body>
    </html>
  );
}
