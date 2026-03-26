import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./ProductDetail.css";

function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { addToCart } = useCart();

  useEffect(() => {
    setLoading(true);
    fetch(`http://localhost:8080/api/product/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Product not found");
        return res.json();
      })
      .then((data) => {
        setProduct(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="page-status">Loading...</div>;
  if (error) return <div className="page-status error">Error: {error}</div>;
  if (!product) return <div className="page-status">Product not found.</div>;

  return (
    <div className="product-detail">
      <Link to="/products" className="back-link">
        &larr; Back to Products
      </Link>
      <div className="product-detail-card">
        {product.imageData && (
          <img
            src={`data:${product.imageType};base64,${product.imageData}`}
            alt={product.imageName || product.name}
            className="detail-image"
          />
        )}
        <div className="detail-header">
          <h1>{product.name}</h1>
          {product.brand && (
            <p className="detail-brand">by {product.brand}</p>
          )}
        </div>

        <p className="detail-price">${product.price?.toFixed(2)}</p>

        {product.description && (
          <p className="detail-description">{product.description}</p>
        )}

        <div className="detail-meta">
          {product.category && (
            <div className="detail-meta-item">
              <span className="meta-label">Category</span>
              <span className="detail-category">{product.category}</span>
            </div>
          )}
          {product.releaseDate && (
            <div className="detail-meta-item">
              <span className="meta-label">Release Date</span>
              <span className="meta-value">{product.releaseDate}</span>
            </div>
          )}
          <div className="detail-meta-item">
            <span className="meta-label">Availability</span>
            <span className={`detail-availability ${product.productAvailable ? "in-stock" : "out-of-stock"}`}>
              {product.productAvailable ? "In Stock" : "Out of Stock"}
            </span>
          </div>
          <div className="detail-meta-item">
            <span className="meta-label">Stock Quantity</span>
            <span className="meta-value">{product.stockQuantity ?? "N/A"}</span>
          </div>
        </div>

        <button
          className="add-to-cart-btn detail-cart-btn"
          onClick={() => addToCart(product)}
          disabled={!product.productAvailable}
        >
          {product.productAvailable ? "Add to Cart" : "Out of Stock"}
        </button>
      </div>
    </div>
  );
}

export default ProductDetail;
