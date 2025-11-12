import React from 'react';
import { Link } from 'react-router-dom';
import { FiMail, FiPhone, FiMapPin } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer className="text-white relative overflow-hidden" style={{ backgroundColor: '#040504' }}>
      {/* Decorative gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-golden-900/10 via-transparent to-transparent"></div>
      
      <div className="container py-12 md:py-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Company Info */}
          <div className="md:col-span-2">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-golden-500 to-golden-600 shadow-lg">
                <img 
                  src="https://res.cloudinary.com/dpznya3mz/image/upload/v1756651335/ogla/static/ogla_icon.webp/ogla_icon.png" 
                  alt="Ogla Icon" 
                  className="w-full h-full object-cover rounded-xl"
                />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Ogla Trading</h3>
                <p className="text-sm text-gray-400">Shea Butter & General Trading</p>
              </div>
            </div>
            <p className="text-gray-300 mb-6 leading-relaxed">
              Premium products from Northern Ghana, celebrating authentic craftsmanship 
              and natural excellence through our three distinct brands.
            </p>
            <div className="space-y-3">
              <div className="flex items-center text-gray-300 hover:text-golden-400 transition-colors duration-300 group">
                <FiMapPin className="mr-3 text-golden-500 group-hover:scale-110 transition-transform duration-300" />
                <span>Lawra, Upper West Region, Ghana</span>
              </div>
              <div className="flex items-center text-gray-300 hover:text-golden-400 transition-colors duration-300 group">
                <FiPhone className="mr-3 text-golden-500 group-hover:scale-110 transition-transform duration-300" />
                <span>+233 54 152 8841</span>
              </div>
              <div className="flex items-center text-gray-300 hover:text-golden-400 transition-colors duration-300 group">
                <FiMail className="mr-3 text-golden-500 group-hover:scale-110 transition-transform duration-300" />
                <span>oglatrade@gmail.com</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-6 text-white">Quick Links</h4>
            <ul className="space-y-3">
              <li>
                <Link to="/" className="text-gray-300 hover:text-golden-400 transition-all duration-300 inline-block hover:translate-x-1">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-gray-300 hover:text-golden-400 transition-all duration-300 inline-block hover:translate-x-1">
                  About
                </Link>
              </li>
              <li>
                <Link to="/products" className="text-gray-300 hover:text-golden-400 transition-all duration-300 inline-block hover:translate-x-1">
                  Products
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-gray-300 hover:text-golden-400 transition-all duration-300 inline-block hover:translate-x-1">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Our Brands */}
          <div>
            <h4 className="text-lg font-semibold mb-6 text-white">Our Brands</h4>
            <ul className="space-y-3">
              <li>
                <Link to="/brand/la-veeda" className="text-gray-300 hover:text-golden-400 transition-all duration-300 inline-block hover:translate-x-1">
                  La Veeda
                </Link>
              </li>
              <li>
                <Link to="/brand/afrismocks" className="text-gray-300 hover:text-golden-400 transition-all duration-300 inline-block hover:translate-x-1">
                  AfriSmocks
                </Link>
              </li>
              <li>
                <Link to="/brand/ogribusiness" className="text-gray-300 hover:text-golden-400 transition-all duration-300 inline-block hover:translate-x-1">
                  OgriBusiness
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 text-center">
          <p className="text-gray-400 text-sm">
            © 2024 Ogla Shea Butter & General Trading. All rights reserved.
          </p>
          <p className="text-gray-500 text-xs mt-2">
            Empowering communities through authentic Ghanaian craftsmanship
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
