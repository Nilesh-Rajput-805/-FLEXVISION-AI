import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from './components/ui/toaster';
import { TooltipProvider } from './components/ui/tooltip';
import { ErrorBoundary } from './components/error-boundary';
import { Shell } from './components/Shell';
import { Route, Router as WouterRouter, Switch, useLocation } from 'wouter';
import Home from './pages/Home';
import Studio from './pages/Studio';
import FlexMode from './pages/FlexMode';
import PoseMirror from './pages/PoseMirror';
import LiveMode from './pages/LiveMode';
import { InfoMode, About } from './pages/InfoPage';
import NotFound from './pages/not-found';

const queryClient = new QueryClient();

function RoutedErrorBoundary({ children }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function Router() {
  return <Shell><RoutedErrorBoundary>
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/studio" component={Studio} />
      <Route path="/flex" component={FlexMode} />
      <Route path="/mirror" component={PoseMirror} />
      <Route path="/train"><LiveMode mode="train" /></Route>
      <Route path="/game"><LiveMode mode="game" /></Route>
      <Route path="/gestures"><InfoMode kind="gestures" /></Route>
      <Route path="/about" component={About} />
      <Route component={NotFound} />
    </Switch>
  </RoutedErrorBoundary></Shell>;
}

function App() {
  return <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><Router /></WouterRouter>
      <Toaster />
    </TooltipProvider>
  </QueryClientProvider>;
}

export default App;