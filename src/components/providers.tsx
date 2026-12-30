import { ThemeProvider } from "./theme-provider";
import MotionPreferences from "./motion-preferences";

export const Providers = ({ children }: { children: React.ReactNode }) => (
  <ThemeProvider attribute="class" defaultTheme="dark" forcedTheme="dark" disableTransitionOnChange>
    <MotionPreferences>{children}</MotionPreferences>
  </ThemeProvider>
);
