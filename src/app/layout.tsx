import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import './globals.css';
import { getAuthenticatedUser } from '@/lib/supabase/auth';
import AuthStateListener from './auth-state-listener';
import { ThemeProvider } from '@/components/ThemeProvider';

export const metadata: Metadata = {
  title: 'Historial Clínico',
  description: 'Gestión de pacientes e historial clínico',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const theme = cookieStore.get('theme')?.value === 'dark' ? 'dark' : 'light';
  const userPromise = getAuthenticatedUser();

  return (
    <html
      lang="es"
      className={theme === 'dark' ? 'dark' : ''}
      style={{ colorScheme: theme }}
      suppressHydrationWarning
    >
      <body className="min-h-screen flex flex-col">
        <ThemeProvider initialTheme={theme}>
          <AuthStateListener />
          {children}
          <AuthFooter userPromise={userPromise} />
        </ThemeProvider>
      </body>
    </html>
  );
}

async function AuthFooter({ userPromise }: { userPromise: ReturnType<typeof getAuthenticatedUser> }) {
  const user = await userPromise;
  if (!user) return null;

  return (
    <footer className="mt-auto flex items-center justify-between border-t border-border-subtle bg-bg-secondary px-4 py-3 sm:px-6">
      <span className="text-sm text-text-secondary">{user.email}</span>
      <form action="/logout" method="post">
        <button type="submit" className="text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-300 dark:hover:text-brand-200">
          Cerrar sesión
        </button>
      </form>
    </footer>
  );
}
