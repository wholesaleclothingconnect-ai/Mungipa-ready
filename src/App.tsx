import { Switch, Route, Router as WouterRouter } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import Home from "@/pages/Home";
import CategoryPage from "@/pages/CategoryPage";
import Contact from "@/pages/Contact";
import Admin from "@/pages/Admin";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/fancy-salwar">
        <CategoryPage category="Fancy Salwar Suit" slug="fancy-salwar" />
      </Route>
      <Route path="/kurti">
        <CategoryPage category="Ready Made Kurti" slug="kurti" />
      </Route>
      <Route path="/nighty">
        <CategoryPage category="Nighty Collection" slug="nighty" />
      </Route>
      <Route path="/dupatta">
        <CategoryPage category="Dupatta Collection" slug="dupatta" />
      </Route>
      <Route path="/stole">
        <CategoryPage category="Stole Collection" slug="stole" />
      </Route>
      <Route path="/contact" component={Contact} />
      <Route path="/admin" component={Admin} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <Router />
      <Toaster />
    </WouterRouter>
  );
}

export default App;
