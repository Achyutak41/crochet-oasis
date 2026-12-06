import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import axios from "axios";

const ProductContext = createContext();

const API_URL = `${import.meta.env.VITE_API_URL}/products`;

const convertGoogleDriveUrl = (url) => {
  if (!url) return url;

  const trimmedUrl = url.trim();

  // Already converted Google Drive URL
  if (
    trimmedUrl.includes("drive.google.com/uc?") &&
    trimmedUrl.includes("id=")
  ) {
    return trimmedUrl;
  }

  // Format:
  // https://drive.google.com/file/d/FILE_ID/view
  const fileMatch = trimmedUrl.match(
    /drive\.google\.com\/file\/d\/([^/]+)/
  );

  if (fileMatch) {
    const fileId = fileMatch[1];

    return `https://drive.google.com/uc?export=view&id=${fileId}`;
  }

  // Format:
  // https://drive.google.com/open?id=FILE_ID
  const openMatch = trimmedUrl.match(
    /drive\.google\.com\/open\?id=([^&]+)/
  );

  if (openMatch) {
    const fileId = openMatch[1];

    return `https://drive.google.com/uc?export=view&id=${fileId}`;
  }

  // If it isn't a Google Drive URL,
  // keep the original URL.
  return trimmedUrl;
};

export function ProductProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // =========================================================
  // Get Admin JWT Token
  // =========================================================
  const getAdminToken = () => {
    return localStorage.getItem("crochetOasisAdminToken");
  };

  // =========================================================
  // Fetch Products
  // =========================================================
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);

     const response = await axios.get(`${API_URL}/`);

const normalizedProducts = response.data.map((product) => ({
  ...product,
  image: convertGoogleDriveUrl(product.image),
}));

setProducts(normalizedProducts);
    } catch (err) {
      console.error(
        "Failed to fetch products:",
        err.response?.data || err
      );

      setError("Unable to load products.");
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // Load Products When App Starts
  // =========================================================
  useEffect(() => {
    fetchProducts();
  }, []);

  // =========================================================
  // Add Product
  // =========================================================
  const addProduct = async (productData) => {
    try {
      const token = getAdminToken();
      const normalizedProductData = {
  ...productData,
  image: convertGoogleDriveUrl(productData.image),
};
      const response = await axios.post(
        `${API_URL}/`,
        normalizedProductData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const normalizedProduct = {
        ...response.data,
        image: convertGoogleDriveUrl(response.data.image),
      };



      setProducts((currentProducts) => [
        ...currentProducts,
        normalizedProduct,
      ]);

      return normalizedProduct;
    } catch (err) {
      console.error(
        "Failed to add product:",
        err.response?.data || err
      );

      throw err;
    }
  };

  // =========================================================
  // Update Product
  // =========================================================
  const updateProduct = async (
    productId,
    productData
  ) => {
    try {
      const token = getAdminToken();
      const normalizedProductData = {
  ...productData,
  image: convertGoogleDriveUrl(productData.image),
};
      const response = await axios.put(
        `${API_URL}/${productId}`,
        normalizedProductData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const normalizedProduct = {
        ...response.data,
        image: convertGoogleDriveUrl(response.data.image),
      };

      setProducts((currentProducts) =>
        currentProducts.map((product) =>
          product.id === productId
            ? normalizedProduct
            : product
        )
      );

      return normalizedProduct;
    } catch (err) {
      console.error(
        "Failed to update product:",
        err.response?.data || err
      );

      throw err;
    }
  };

  // =========================================================
  // Delete Product
  // =========================================================
  const deleteProduct = async (productId) => {
    try {
      const token = getAdminToken();

      await axios.delete(
        `${API_URL}/${productId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setProducts((currentProducts) =>
        currentProducts.filter(
          (product) => product.id !== productId
        )
      );
    } catch (err) {
      console.error(
        "Failed to delete product:",
        err.response?.data || err
      );

      throw err;
    }
  };

  // =========================================================
  // Context Provider
  // =========================================================
  return (
    <ProductContext.Provider
      value={{
        products,
        loading,
        error,
        fetchProducts,
        addProduct,
        updateProduct,
        deleteProduct,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
}

// =========================================================
// Custom Hook
// =========================================================
export function useProducts() {
  return useContext(ProductContext);
}