import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
  return (
    <div className="home">
      <section className="home-hero">
        <h1>Welcome to ShopEase</h1>
        <p>Discover amazing products at unbeatable prices</p>
        <div className="home-actions">
          <Link to="/products" className="home-cta">
            Browse All Products
          </Link>
          <Link to="/add-product" className="home-cta home-cta-secondary">
            Add Product
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Home;
