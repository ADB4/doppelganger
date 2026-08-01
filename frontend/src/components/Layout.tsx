import { createContext, useContext, useState, useMemo, type ReactNode } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  IconButton,
  CssBaseline,
  Snackbar,
  Alert,
  Tabs,
  Tab,
} from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import { Brightness4, Brightness7 } from '@mui/icons-material';
import { buildTheme } from '../theme';

export type AppTab = 'search' | 'query';

const ColorModeContext = createContext<'light' | 'dark'>('light');

// eslint-disable-next-line react-refresh/only-export-components
export function useColorMode() {
  return useContext(ColorModeContext);
}

interface LayoutProps {
  children: ReactNode;
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  notification: { open: boolean; message: string; severity: 'success' | 'error' | 'info' };
  onCloseNotification: () => void;
}

export default function Layout({
  children,
  activeTab,
  onTabChange,
  notification,
  onCloseNotification,
}: LayoutProps) {
  const [mode, setMode] = useState<'light' | 'dark'>('light');
  const theme = useMemo(() => buildTheme(mode), [mode]);

  return (
    <ThemeProvider theme={theme}>
      <ColorModeContext.Provider value={mode}>
        <CssBaseline />
        <AppBar position="static">
          <Toolbar>
            <Typography variant="h6">Doppelganger</Typography>
            <Tabs
              value={activeTab}
              onChange={(_, value) => onTabChange(value as AppTab)}
              textColor="inherit"
              sx={{
                flexGrow: 1,
                ml: 4,
                // Light: white on the black primary AppBar. Dark: the AppBar is a dark
                // surface (not primary), so use the #e4ff33 accent.
                '& .MuiTabs-indicator': {
                  backgroundColor: mode === 'dark' ? 'primary.main' : 'primary.contrastText',
                },
              }}
            >
              <Tab label="Search" value="search" />
              <Tab label="Query" value="query" />
            </Tabs>
            <IconButton color="inherit" onClick={() => setMode(m => (m === 'light' ? 'dark' : 'light'))}>
              {mode === 'light' ? <Brightness4 /> : <Brightness7 />}
            </IconButton>
          </Toolbar>
        </AppBar>
        <Container maxWidth="xl" sx={{ mt: 3, mb: 3 }}>
          {children}
        </Container>
        <Snackbar
          open={notification.open}
          autoHideDuration={4000}
          onClose={onCloseNotification}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert onClose={onCloseNotification} severity={notification.severity} variant="filled">
            {notification.message}
          </Alert>
        </Snackbar>
      </ColorModeContext.Provider>
    </ThemeProvider>
  );
}
