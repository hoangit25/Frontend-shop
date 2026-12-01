import Header from './header';
import Hero from "./heroBar";
import { Outlet } from "react-router-dom";

function HelpLayoutDefault() {
  return (
    <div className="min-h-screen pb-20">
      <Header />
      <Hero />
      <main>
        <Outlet/>
      </main>
      
    </div>
  );
}

export default HelpLayoutDefault;
