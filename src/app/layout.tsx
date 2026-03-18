import type { Metadata } from 'next';
import { Inspector } from 'react-dev-inspector';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'HSE管理数据平台',
    template: '%s | HSE管理数据平台',
  },
  description:
    '吉林油田乾安10万千瓦光伏发电及升压站EPC总承包项目HSE管理数据平台，提供安全隐患管理、安全检查、安全培训、特种作业人员管理等全方位HSE管理功能。',
  keywords: [
    'HSE管理',
    '安全管理',
    '光伏发电',
    '吉林油田',
    '安全隐患',
    '安全检查',
    '安全培训',
    '特种作业人员',
  ],
  authors: [{ name: 'HSE管理平台' }],
  generator: 'Coze Code',
  openGraph: {
    title: 'HSE管理数据平台',
    description:
      '吉林油田乾安10万千瓦光伏发电及升压站EPC总承包项目HSE管理数据平台',
    locale: 'zh_CN',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isDev = process.env.COZE_PROJECT_ENV === 'DEV';

  return (
    <html lang="en">
      <body className={`antialiased`}>
        {isDev && <Inspector />}
        {children}
      </body>
    </html>
  );
}
