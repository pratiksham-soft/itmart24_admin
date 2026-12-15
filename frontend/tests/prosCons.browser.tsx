import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import ProductDetailsModal from "../src/pages/Products/ProductDetailsModal";
import "../src/index.css";

function Fixture() {
  const [open, setOpen] = useState(true);
  return <><button onClick={() => setOpen(true)}>Open fixture product</button><ProductDetailsModal isOpen={open} productId="fixture" onClose={() => setOpen(false)} /></>;
}
createRoot(document.getElementById("root")!).render(<React.StrictMode><Fixture /></React.StrictMode>);
