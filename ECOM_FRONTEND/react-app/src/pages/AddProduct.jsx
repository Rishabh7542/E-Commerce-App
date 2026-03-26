import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AddProduct.css";

const API_URL = "http://localhost:8080/api/product";

function AddProduct() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const [product, setProduct] = useState({
    name: "",
    brand: "",
    description: "",
    price: "",
    category: "",
    stockQuantity: "",
    releaseDate: "",
    productAvailable: false,
  });
  const [image, setImage] = useState(null);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setProduct((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageChange = (e) => {
    setImage(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      // Format releaseDate from yyyy-MM-dd to dd-MM-yyyy for backend
      let releaseDate = product.releaseDate;
      if (releaseDate) {
        const [y, m, d] = releaseDate.split("-");
        releaseDate = `${d}-${m}-${y}`;
      }

      const productPayload = {
        id: 0,
        name: product.name,
        description: product.description,
        brand: product.brand,
        price: parseFloat(product.price) || 0,
        category: product.category,
        releaseDate: releaseDate || null,
        productAvailable: product.productAvailable,
        stockQuantity: parseInt(product.stockQuantity, 10) || 0,
      };

      const formData = new FormData();
      formData.append(
        "product",
        new Blob([JSON.stringify(productPayload)], {
          type: "application/json",
        })
      );
      if (image) {
        formData.append("imageFile", image);
      }

      const res = await fetch(API_URL, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Failed to add product");

      navigate("/products");
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <div className="add-product">
      <h1>Add Product</h1>

      {error && <p className="form-error">{error}</p>}

      <form className="product-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Name</label>
          <input
            id="name"
            name="name"
            type="text"
            value={product.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="brand">Brand</label>
          <input
            id="brand"
            name="brand"
            type="text"
            value={product.brand}
            onChange={handleChange}
          />
        </div>

        <div className="form-group full-width">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            rows="4"
            value={product.description}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="price">Price</label>
          <input
            id="price"
            name="price"
            type="number"
            step="0.01"
            min="0"
            value={product.price}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="category">Category</label>
          <input
            id="category"
            name="category"
            type="text"
            value={product.category}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="stockQuantity">Stock Quantity</label>
          <input
            id="stockQuantity"
            name="stockQuantity"
            type="number"
            min="0"
            value={product.stockQuantity}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="releaseDate">Release Date</label>
          <input
            id="releaseDate"
            name="releaseDate"
            type="date"
            value={product.releaseDate}
            onChange={handleChange}
          />
        </div>

        <div className="form-group full-width">
          <label htmlFor="image">Product Image</label>
          <input
            id="image"
            name="image"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            required
          />
          {image && <p className="file-name">{image.name}</p>}
        </div>

        <div className="form-group full-width checkbox-group">
          <label>
            <input
              type="checkbox"
              name="productAvailable"
              checked={product.productAvailable}
              onChange={handleChange}
            />
            Product Available
          </label>
        </div>

        <div className="form-group full-width">
          <button
            type="submit"
            className="submit-btn"
            disabled={submitting}
          >
            {submitting ? "Adding..." : "Add Product"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddProduct;
