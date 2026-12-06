import { useMemo, useState } from "react";
import MarkdownDescription from "../../components/MarkdownDescription";
import AdminNavbar from "../../components/admin/AdminNavbar";
import AdminSidebar from "../../components/admin/AdminSidebar";

import { useProducts } from "../../context/ProductContext";


// =========================================================
// Google Drive Image URL Converter
// =========================================================
const getImageUrl = (url) => {
  if (!url || typeof url !== "string") {
    return null;
  }

  const trimmedUrl = url.trim();

  if (!trimmedUrl) {
    return null;
  }

  // Already converted Google Drive URL
  if (
    trimmedUrl.includes("drive.google.com/uc?") &&
    trimmedUrl.includes("id=")
  ) {
    return trimmedUrl;
  }

  // Google Drive sharing URL:
  // https://drive.google.com/file/d/FILE_ID/view
  const fileMatch = trimmedUrl.match(
    /drive\.google\.com\/file\/d\/([^/]+)/
  );

  if (fileMatch) {
    const fileId = fileMatch[1];

    return `https://drive.google.com/uc?export=view&id=${fileId}`;
  }

  // Google Drive open URL:
  // https://drive.google.com/open?id=FILE_ID
  const openMatch = trimmedUrl.match(
    /drive\.google\.com\/open\?id=([^&]+)/
  );

  if (openMatch) {
    const fileId = openMatch[1];

    return `https://drive.google.com/uc?export=view&id=${fileId}`;
  }

  // Normal image URL
  return trimmedUrl;
};


function AdminProducts() {

  // =========================================================
  // Product Context
  // =========================================================

  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
  } = useProducts();


  // =========================================================
  // Search / Filter
  // =========================================================

  const [search, setSearch] = useState("");

  const [categoryFilter, setCategoryFilter] =
    useState("All");


  // =========================================================
  // Modal State
  // =========================================================

  const [showForm, setShowForm] =
    useState(false);

  const [editingProduct, setEditingProduct] =
    useState(null);


  // =========================================================
  // Product Form
  // =========================================================

  const [productForm, setProductForm] = useState({
    name: "",
    category: "Home Decor",
    price: "",
    image: "",
    description: "",
  });


  // =========================================================
  // Categories
  // =========================================================

  const categories = [
    "All",
    "Home Decor",
    "Accessories",
    "Gifts",
  ];


  // =========================================================
  // Filter Products
  // =========================================================

  const filteredProducts = useMemo(() => {

    return products.filter((product) => {

      const searchText =
        search.toLowerCase();


      const productName =
        product.name || "";


      const matchesSearch =
        productName
          .toLowerCase()
          .includes(searchText);


      const matchesCategory =
        categoryFilter === "All" ||
        product.category === categoryFilter;


      return (
        matchesSearch &&
        matchesCategory
      );

    });

  }, [
    products,
    search,
    categoryFilter,
  ]);


  // =========================================================
  // Open Add Product Form
  // =========================================================

  const openAddForm = () => {

    setEditingProduct(null);

    setProductForm({
      name: "",
      category: "Home Decor",
      price: "",
      image: "",
      description: "",
    });

    setShowForm(true);
  };


  // =========================================================
  // Open Edit Product Form
  // =========================================================

  const openEditForm = (product) => {

    setEditingProduct(product);

    setProductForm({
      name: product.name || "",
      category: product.category || "Home Decor",
      price: product.price || "",
      image: product.image || "",
      description: product.description || "",
    });

    setShowForm(true);
  };


  // =========================================================
  // Close Form
  // =========================================================

  const closeForm = () => {

    setShowForm(false);

    setEditingProduct(null);
  };


  // =========================================================
  // Handle Form Changes
  // =========================================================

  const handleChange = (event) => {

    const {
      name,
      value,
    } = event.target;


    setProductForm((current) => ({
      ...current,
      [name]: value,
    }));
  };


  // =========================================================
  // Submit Product
  // =========================================================

  const handleSubmit = async (event) => {

    event.preventDefault();


    // -------------------------------------------------------
    // Validate Image URL
    // -------------------------------------------------------

    if (!productForm.image.trim()) {

      alert(
        "Please enter a product image URL."
      );

      return;
    }


    // -------------------------------------------------------
    // Prepare Product Data
    // -------------------------------------------------------

    const productData = {
      name: productForm.name.trim(),

      category: productForm.category,

      price: Number(productForm.price),

      image: productForm.image.trim(),

      description:
        productForm.description.trim(),
    };


    try {

      // -----------------------------------------------------
      // Update Existing Product
      // -----------------------------------------------------

      if (editingProduct) {

        await updateProduct(
          editingProduct.id,
          productData
        );

      }

      // -----------------------------------------------------
      // Add New Product
      // -----------------------------------------------------

      else {

        await addProduct(productData);

      }


      closeForm();

    } catch (error) {

      console.error(
        "Product save failed:",
        error
      );

      alert(
        "Unable to save the product. Please check that the backend is running."
      );
    }
  };


  // =========================================================
  // Delete Product
  // =========================================================

  const handleDelete = async (product) => {

    const confirmed =
      window.confirm(
        `Delete "${product.name}"?`
      );


    if (!confirmed) {
      return;
    }


    try {

      await deleteProduct(product.id);

    } catch (error) {

      console.error(
        "Product delete failed:",
        error
      );

      alert(
        "Unable to delete the product."
      );
    }
  };


  // =========================================================
  // Render
  // =========================================================

  return (

    <div className="admin-page">

      {/* =====================================================
          Sidebar
      ====================================================== */}

      <AdminSidebar />


      {/* =====================================================
          Main Admin Area
      ====================================================== */}

      <div className="admin-main">

        <AdminNavbar />


        <main className="admin-content">


          {/* =================================================
              Header
          ================================================== */}

          <div className="admin-products-header">

            <div>

              <p className="admin-section-tag">
                PRODUCT MANAGEMENT
              </p>


              <h1>
                Products
              </h1>


              <p>
                Manage the products available
                in your Crochet Oasis store.
              </p>

            </div>


            <button
              type="button"
              className="admin-add-product-button"
              onClick={openAddForm}
            >
              + Add Product
            </button>

          </div>


          {/* =================================================
              Search + Filter
          ================================================== */}

          <section className="admin-product-controls">

            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              className="admin-search-input"
            />


            <div className="admin-filter-buttons">

              {categories.map((category) => (

                <button
                  key={category}
                  type="button"
                  className={
                    categoryFilter === category
                      ? "active"
                      : ""
                  }
                  onClick={() =>
                    setCategoryFilter(category)
                  }
                >
                  {category}
                </button>

              ))}

            </div>

          </section>


          {/* =================================================
              Products
          ================================================== */}

          {filteredProducts.length === 0 ? (

            <div className="admin-empty-state">

              <div>
                🧶
              </div>


              <h3>
                No products found
              </h3>


              <p>
                Try another search or add
                a new product.
              </p>

            </div>

          ) : (

            <section className="admin-products-grid">

              {filteredProducts.map((product) => {

                // ------------------------------------------------
                // Convert Google Drive image URL
                // ------------------------------------------------

                const imageUrl =
                  getImageUrl(product.image);


                return (

                  <article
                    className="admin-product-card"
                    key={product.id}
                  >


                    {/* ==========================================
                        Product Image
                    =========================================== */}

                    <div className="admin-product-image">

                      {imageUrl ? (

                        <img
                          src={imageUrl}
                          alt={
                            product.name ||
                            "Product image"
                          }

                          onError={(event) => {

                            // Hide broken image
                            event.currentTarget.style.display =
                              "none";

                            // Show fallback
                            const parent =
                              event.currentTarget
                                .parentElement;

                            if (parent) {

                              parent.classList.add(
                                "image-error"
                              );

                            }

                          }}
                        />

                      ) : (

                        <div className="admin-no-image">

                          <span>
                            🧶
                          </span>

                          <span>
                            No image
                          </span>

                        </div>

                      )}

                    </div>


                    {/* ==========================================
                        Product Information
                    =========================================== */}

                    <div className="admin-product-info">


                      <span className="admin-product-category">
                        {product.category}
                      </span>


                      <h3>
                        {product.name}
                      </h3>


                      <strong>

                        ₹
                        {Number(
                          product.price || 0
                        ).toLocaleString("en-IN")}

                      </strong>


                      {product.description && (
  <MarkdownDescription
    content={product.description}
  />
)}


                      {/* ========================================
                          Product Actions
                      ========================================= */}

                      <div className="admin-product-actions">


                        <button
                          type="button"
                          onClick={() =>
                            openEditForm(product)
                          }
                          className="admin-edit-button"
                        >
                          Edit
                        </button>


                        <button
                          type="button"
                          onClick={() =>
                            handleDelete(product)
                          }
                          className="admin-delete-button"
                        >
                          Delete
                        </button>


                      </div>

                    </div>

                  </article>

                );

              })}

            </section>

          )}

        </main>

      </div>


      {/* =====================================================
          Add / Edit Product Modal
      ====================================================== */}

      {showForm && (

        <div
          className="admin-modal-overlay"
          onClick={closeForm}
        >


          <div
            className="admin-product-form-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >


            {/* ===============================================
                Modal Header
            ================================================ */}

            <div className="admin-modal-header">

              <div>

                <p className="admin-section-tag">

                  {editingProduct
                    ? "EDIT PRODUCT"
                    : "NEW PRODUCT"}

                </p>


                <h2>

                  {editingProduct
                    ? "Edit Product"
                    : "Add Product"}

                </h2>

              </div>


              <button
                type="button"
                className="admin-modal-close"
                onClick={closeForm}
              >
                ×
              </button>

            </div>


            {/* ===============================================
                Product Form
            ================================================ */}

            <form
              className="admin-product-form"
              onSubmit={handleSubmit}
            >


              {/* Product Name */}

              <div className="admin-form-group">

                <label>
                  Product Name
                </label>


                <input
                  type="text"
                  name="name"
                  value={productForm.name}
                  onChange={handleChange}
                  placeholder="Example: Crochet Rose"
                  required
                />

              </div>


              {/* Category + Price */}

              <div className="admin-form-row">


                <div className="admin-form-group">

                  <label>
                    Category
                  </label>


                  <select
                    name="category"
                    value={productForm.category}
                    onChange={handleChange}
                  >

                    <option value="Home Decor">
                      Home Decor
                    </option>


                    <option value="Accessories">
                      Accessories
                    </option>


                    <option value="Gifts">
                      Gifts
                    </option>

                  </select>

                </div>


                <div className="admin-form-group">

                  <label>
                    Price (₹)
                  </label>


                  <input
                    type="number"
                    name="price"
                    value={productForm.price}
                    onChange={handleChange}
                    placeholder="799"
                    min="0"
                    required
                  />

                </div>

              </div>


              {/* Image URL */}

              <div className="admin-form-group">

                <label>
                  Image URL
                </label>


                <input
                  type="url"
                  name="image"
                  value={productForm.image}
                  onChange={handleChange}
                  placeholder="Paste Google Drive image link"
                  required
                />


                <small>
                  Google Drive:
                  Share → Anyone with the link → Viewer
                </small>

              </div>


              {/* Description */}

              <div className="admin-form-group">

                <label>
                  Description
                </label>


                <textarea
  name="description"
  value={productForm.description}
  onChange={handleChange}
  placeholder={`Write your product description using Markdown...

**Features**
- Handmade crochet
- Premium wool

### Care Instructions
Keep away from water.`}
  rows="8"
/>

<small className="markdown-help">
  Supports Markdown: **bold**, *italic*,
  headings, bullet lists and links.
</small>

              </div>


              {/* Form Buttons */}

              <div className="admin-form-actions">


                <button
                  type="button"
                  className="admin-cancel-button"
                  onClick={closeForm}
                >
                  Cancel
                </button>


                <button
                  type="submit"
                  className="admin-save-button"
                >

                  {editingProduct
                    ? "Save Changes"
                    : "Add Product"}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}


export default AdminProducts;