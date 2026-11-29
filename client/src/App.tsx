import { ThemeProvider } from "next-themes";
import { Route, Switch } from "wouter";
import Home from "./pages/Home";
import GlassLab from "./pages/GlassLab";

export default function App() {
  return (
    <ThemeProvider defaultTheme="dark" attribute="data-theme">
      <Switch>
        <Route path="/glass" component={GlassLab} />
        <Route component={Home} />
      </Switch>
    </ThemeProvider>
  );
}
