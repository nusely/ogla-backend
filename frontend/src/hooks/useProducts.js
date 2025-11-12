import { useState, useEffect, createContext, useContext } from 'react';
import { fetchBrands, fetchProducts, mockData } from '../services/productService';

// Create context for global product state
const ProductContext = createContext();

// Custom hook to use product context
export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
};

// Product provider component
export const ProductProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        
        const [brandsData, productsData] = await Promise.all([
          fetchBrands(),
          fetchProducts()
        ]);

        setBrands(Array.isArray(brandsData) ? brandsData : []);
        setProducts(Array.isArray(productsData) ? productsData : []);
        setError(null);
      } catch (err) {
        setError(err.message);
        console.error('Error loading data:', err);
        setBrands(mockData.brands);
        setProducts(mockData.products);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Get products by brand
  const getProductsByBrand = (brandId) => {
    if (!Array.isArray(products)) return [];
    
    // Handle both string and number brandId
    const filteredProducts = products.filter(product => {
      const productBrandId = product.brandId || product.brand_id;
      return String(productBrandId) === String(brandId);
    });
    
    return filteredProducts;
  };

  // Get featured products
  const getFeaturedProducts = () => {
    if (!Array.isArray(products)) return [];
    return products.filter(product => product.isFeatured);
  };

  // Get product by slug
  const getProductBySlug = (slug) => {
    if (!Array.isArray(products)) return null;
    return products.find(product => product.slug === slug);
  };

  // Get brand by slug
  const getBrandBySlug = (slug) => {
    if (!Array.isArray(brands)) return null;
    return brands.find(brand => brand.slug === slug);
  };

  // Search products
  const searchProducts = (searchTerm, filters = {}) => {
    if (!Array.isArray(products)) return [];
    let filteredProducts = products;

    // Apply search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filteredProducts = filteredProducts.filter(product =>
        product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term) ||
        product.shortDescription.toLowerCase().includes(term)
      );
    }

    // Apply brand filter
    if (filters.brandId) {
      filteredProducts = filteredProducts.filter(product => {
        const productBrandId = product.brandId || product.brand_id;
        return String(productBrandId) === String(filters.brandId);
      });
    }

    // Apply category filter
    if (filters.category) {
      filteredProducts = filteredProducts.filter(product => {
        const productCategory = product.categoryName || product.category;
        return productCategory === filters.category;
      });
    }

    // Apply price range filter
    if (filters.priceRange && (filters.priceRange.min > 0 || filters.priceRange.max < 10000)) {
      filteredProducts = filteredProducts.filter(product => {
        // Get price from multiple possible fields
        const price = product.price || product.pricing?.base || product.pricing?.unitPrice || 0;
        return price >= filters.priceRange.min && price <= filters.priceRange.max;
      });
    }

    // Apply in stock filter
    if (filters.inStock) {
      filteredProducts = filteredProducts.filter(product => 
        product.inStock !== false
      );
    }

    // Apply featured filter
    if (filters.featured) {
      filteredProducts = filteredProducts.filter(product => 
        product.isFeatured
      );
    }

    return filteredProducts;
  };

  const value = {
    products,
    brands,
    loading,
    error,
    getProductsByBrand,
    getFeaturedProducts,
    getProductBySlug,
    getBrandBySlug,
    searchProducts
  };

  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  );
};
