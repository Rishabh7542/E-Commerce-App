import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./AllProducts.css";

const PRODUCTS_API_URL = "http://localhost:8080/api/products";
const SEARCH_API_URL = "http://localhost:8080/api/products/search";

function AllProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchParams] = useSearchParams();
  const { addToCart } = useCart();

  const searchQuery = searchParams.get("search") || "";

  useEffect(() => {
    const controller = new AbortController();
    const endpoint = searchQuery.trim()
      ? `${SEARCH_API_URL}?keyword=${encodeURIComponent(searchQuery.trim())}`
      : PRODUCTS_API_URL;

    const loadProducts = async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(endpoint, { signal: controller.signal });

        if (!res.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await res.json();
        setProducts(data);
      } catch (err) {
        if (err.name === "AbortError") {
          return;
        }

        setError(err.message);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadProducts();

    return () => controller.abort();
  }, [searchQuery]);

  if (loading) return <div className="page-status">Loading products...</div>;
  if (error) return <div className="page-status error">Error: {error}</div>;

  return (
    <div className="all-products">
      <h1>
        {searchQuery ? `Results for "${searchQuery}"` : "All Products"}
      </h1>
      {products.length === 0 ? (
        <p className="no-results">No products found.</p>
      ) : (
        <div className="products-grid">
          {products.map((product) => (
            <Link
              key={product.id}
              to={`/product/${product.id}`}
              className="product-card"
            >
              {product.imageData && (
                <img
                  src={`data:${product.imageType};base64,${product.imageData}`}
                  alt={product.imageName || product.name}
                  className="product-image"
                />
              )}
              <div className="product-info">
                <h3 className="product-name">{product.name}</h3>
                {product.brand && (
                  <p className="product-brand">{product.brand}</p>
                )}
                <p className="product-price">
                  ${product.price?.toFixed(2)}
                </p>
                {product.category && (
                  <span className="product-category">{product.category}</span>
                )}
                <p className={`product-stock ${!product.productAvailable ? "out-of-stock" : ""}`}>
                  {product.productAvailable
                    ? `In Stock (${product.stockQuantity})`
                    : "Out of Stock"}
                </p>
                <button
                  className="add-to-cart-btn"
                  onClick={(e) => {
                    e.preventDefault();
                    addToCart(product);
                  }}
                  disabled={!product.productAvailable}
                >
                  {product.productAvailable ? "Add to Cart" : "Unavailable"}
                </button>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default AllProducts;
