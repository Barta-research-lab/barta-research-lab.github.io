import Footer from "../components/General/Footer";
import Navbar from "../components/General/Navbar";
import Events from "../components/Events/Events";
import { useEffect } from "react";

const EventsPage = () => {
  // SEO meta tags for this page are generated into events/index.html by scripts/postbuild.mjs
  useEffect(() => {
    document.title = "Events | BARTA Research Lab";
  }, []);

  return (
    <>
      <div className="px-2 md:px-0 bg-cream-primary min-h-screen">
        <Navbar />
        <div className="pt-20 lg:pt-24 pb-16">
          <div className="container mx-auto max-w-7xl px-4">
            <Events />
          </div>
        </div>
        <Footer />
      </div>
    </>
  );
};

export default EventsPage;

