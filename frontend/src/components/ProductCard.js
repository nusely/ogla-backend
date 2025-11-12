import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiShoppingBag, FiPlus, FiCheck } from 'react-icons/fi';
import { useRequestBasket } from '../contexts/RequestBasketContext';
import LazyImage from './LazyImage';
import { getProductImage } from '../utils/imageUtils';
import { trackAddToRequest } from '../utils/analytics';

const ProductCard = ({ product, className = '' }) => {
  const { addToRequest, isInRequest, getItemQuantity } = useRequestBasket();
  const [isAddingToRequest, setIsAddingToRequest] = useState(false);

  const handleAddToRequest = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    setIsAddingToRequest(true);
    try {
      addToRequest(product, 1);
      
      // Track add to request action
      const price = getProductPrice(product);
      trackAddToRequest(product.name, product._id || product.id, product.brandName, price);
      
      // Show success feedback
      setTimeout(() => setIsAddingToRequest(false), 1000);
    } catch (error) {
      console.error('Error adding to request:', error);
      setIsAddingToRequest(false);
    }
  };

  const formatPrice = (price) => {
    if (!price || isNaN(price)) return 'GH₵0.00';
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS'
    }).format(price);
  };

  // Get the correct price from product
  const getProductPrice = (product) => {
    if (product.price) return product.price;
    if (product.pricing?.base) return product.pricing.base;
    if (product.pricing?.unitPrice) return product.pricing.unitPrice;
    return 0;
  };

  const isProductInRequest = isInRequest(product._id);
  const requestQuantity = getItemQuantity(product._id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8, scale: 1.02 }}
      className={`group bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden h-full flex flex-col border border-gray-100 hover:border-golden-200 ${className}`}
    >
      {/* Product Image */}
      <div className="relative overflow-hidden aspect-square bg-gradient-to-br from-gray-50 to-gray-100">
        <LazyImage
          src={getProductImage(product)}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          placeholder="https://res.cloudinary.com/dpznya3mz/image/upload/v1756651328/ogla/static/laveedaimageplaceholder.png/laveedaimageplaceholder.png"
        />
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        
        {/* Featured Badge */}
        {product.featured && (
          <div className="absolute top-3 left-3 z-10">
            <span className="bg-gradient-to-r from-green-500 to-green-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg animate-pulse-glow">
              ⭐ Featured
            </span>
          </div>
        )}
        
        {/* Quick Actions */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-500 flex items-center justify-center">
          <div className="opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-4 group-hover:translate-y-0 flex space-x-3">
            <button 
              onClick={handleAddToRequest}
              disabled={isAddingToRequest}
              className={`p-3 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-110 ${
                isProductInRequest 
                  ? 'bg-gradient-to-r from-golden-600 to-golden-700 text-white' 
                  : 'bg-white hover:bg-golden-50 text-gray-700'
              }`}
            >
              {isAddingToRequest ? (
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-current border-t-transparent"></div>
              ) : isProductInRequest ? (
                <FiCheck size={20} />
              ) : (
                <FiShoppingBag size={20} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col">
        {/* Brand */}
        {product.brandName && (
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
            {product.brandName}
          </p>
        )}
        
        {/* Product Name */}
        <Link to={`/product/${product.slug}`}>
          <h3 className="text-lg sm:text-lg font-semibold text-gray-900 mb-2 transition-colors line-clamp-2 hover:text-golden-600">
            {product.name}
          </h3>
        </Link>
        
        {/* Short Description */}
        <p className="text-sm sm:text-sm text-gray-600 mb-3 line-clamp-2 h-8 sm:h-10 flex items-center">
          {product.shortDescription || product.description || 'Natural product for all types'}
        </p>
        
        {/* Price */}
        <div className="flex items-center justify-between mb-3 mt-auto">
          <div>
            <span className="text-lg sm:text-lg font-bold text-gray-900">
              {formatPrice(getProductPrice(product))}
            </span>
            {((product.pricing?.bulkPricing && product.pricing.bulkPricing.length > 0) || product.bulkPricing) && (
              <p className="text-sm text-gray-500">
                Bulk pricing available
              </p>
            )}
          </div>
        </div>
        
        {/* Available Sizes/Variants */}
        {product.variants && product.variants.length > 0 && product.variants[0]?.options && (
          <div className="mb-3">
            <p className="text-sm text-gray-500 mb-1">Available in:</p>
            <div className="flex flex-wrap gap-1">
              {product.variants[0].options.slice(0, 3).map((option, index) => (
                <span 
                  key={index}
                  className="text-sm bg-gray-100 text-gray-700 px-2 py-1 rounded"
                >
                  {option}
                </span>
              ))}
              {product.variants[0].options.length > 3 && (
                <span className="text-sm text-gray-500">
                  +{product.variants[0].options.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}
        
        {/* Action Buttons */}
        <div className="flex flex-col space-y-2 mt-auto">
          {/* Add to Request Button - Now visible for all users */}
          <button
            onClick={handleAddToRequest}
            disabled={isAddingToRequest}
            className={`w-full btn text-center text-sm sm:text-sm py-2.5 sm:py-3 text-white transition-all duration-300 rounded-lg font-semibold shadow-md hover:shadow-lg transform hover:-translate-y-0.5 ${
              isProductInRequest ? 'bg-gradient-to-r from-golden-700 to-golden-800' : 'bg-gradient-to-r from-golden-500 to-golden-600'
            }`}
          >
            {isAddingToRequest ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                <span className="text-sm">Adding...</span>
              </div>
            ) : isProductInRequest ? (
              <div className="flex items-center justify-center">
                <FiCheck className="mr-2 w-4 h-4" />
                <span className="text-sm">In Request ({requestQuantity})</span>
              </div>
            ) : (
              <div className="flex items-center justify-center">
                <FiPlus className="mr-2 w-4 h-4" />
                <span className="text-sm">Add to Request</span>
              </div>
            )}
          </button>
          
          <Link 
            to={`/product/${product.slug}`}
            className="w-full btn text-center text-sm sm:text-sm py-2.5 sm:py-3 bg-transparent border-2 border-golden-500 text-golden-600 hover:text-white hover:bg-gradient-to-r hover:from-golden-500 hover:to-golden-600 transition-all duration-300 rounded-lg font-semibold shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
          >
            View Details
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
