
import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";

import { useProducts } from "../context/ProductContext";
import { useCart } from "../context/CartContext";

import MarkdownDescription from "../components/MarkdownDescription";

function ProductDetails() {
  const { products } = useProducts();
  const { id } = useParams();
  const { addToCart } = useCart();

  const [quantity, setQuantity] = useState(1);
  const [isImageOpen, setIsImageOpen] = useState(false);

  const product = products.find(
    (item) => item.id === Number(id)
  );

  // Full-screen image keyboard handling
  useEffect(() => {
    if (!isImageOpen) return;

    const previousOverflow = document.body.style.overflow;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsImageOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isImageOpen]);

  if (!product) {
    return (
      <main className="product-not-found">
        <h1>Product Not Found</h1>

        <p>
          Sorry, we couldn't find the product
          you're looking for.
        </p>

        <Link to="/products" className="product-button">
          Back to Products
        </Link>
      </main>
    );
  }

  const handleIncrease = () => {
    setQuantity((current) => current + 1);
  };

  const handleDecrease = () => {
    setQuantity((current) => Math.max(1, current - 1));
  };

  const handleAddToCart = () => {
    addToCart(product, quantity);
    alert(`${product.name} added to cart!`);
  };

  return (
    <main className="product-details-page">

      <div className="product-details-container">

        {/* Product Image */}
        <div className="product-details-image">

          <button
            type="button"
            className="product-image-preview-button"
            onClick={() => setIsImageOpen(true)}
            aria-label={`View ${product.name} image in full size`}
          >
            <img
              src={product.image}
              alt={product.name}
            />

            <span className="product-image-zoom-hint">
              Click to enlarge
            </span>
          </button>

        </div>

        {/* Product Information */}
        <div className="product-details-info">

          <p className="product-details-category">
            {product.category}
          </p>

          <h1>
            {product.name}
          </h1>

          <p className="product-details-price">
            ₹{product.price}
          </p>

          {/* Actual Product Description */}
          <div className="product-details-description">

            {product.description ? (
              <MarkdownDescription
                content={product.description}
              />
            ) : (
              <p>No description available.</p>
            )}

          </div>

          {/* Quantity */}
          <div className="quantity-section">

            <label>Quantity</label>

            <div className="quantity-control">

              <button onClick={handleDecrease}>
                −
              </button>

              <span>{quantity}</span>

              <button onClick={handleIncrease}>
                +
              </button>

            </div>

          </div>

          {/* Actions */}
          <div className="product-actions">

            <button
              className="add-cart-button"
              onClick={handleAddToCart}
            >
              Add to Cart
            </button>

            <Link
              to="/products"
              className="continue-shopping-button"
            >
              Continue Shopping
            </Link>

          </div>

          {/* Product Information */}
          <div className="product-extra-info">

            <div>
              <strong>Handmade</strong>
              <span>Carefully crafted by hand</span>
            </div>

            <div>
              <strong>Made to Order</strong>
              <span>Custom options available</span>
            </div>

            <div>
              <strong>Care Instructions</strong>
              <span>Handle with care and keep dry</span>
            </div>

          </div>

        </div>

      </div>

      {/* Full-size Image Lightbox */}
      {isImageOpen && (

        <div
          className="product-image-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Full-size image of ${product.name}`}
          onClick={() => setIsImageOpen(false)}
        >

          <button
            type="button"
            className="product-image-lightbox-close"
            onClick={() => setIsImageOpen(false)}
            aria-label="Close full-size image"
          >
            &times;
          </button>

          <img
            src={product.image}
            alt={product.name}
            className="product-image-lightbox-img"
            onClick={(event) => event.stopPropagation()}
          />

        </div>

      )}

    </main>
  );
}

export default ProductDetails;
