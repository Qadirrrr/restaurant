// src/components/Menu/Menu.jsx
import React, { useState, useEffect, useRef } from "react";
import {
  FaUtensils,
  FaShoppingCart,
  FaPlus,
  FaMinus,
  FaTimes,
  FaChevronLeft,
  FaStar,
  FaLeaf,
  FaFire,
  FaCheckCircle,
  FaTruck,
  FaClock,
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { getServices, createOrder, API_URL } from "../../api";
import chickenImg from "../../assets/Chicken.jpg";
import spicyChickenImg from "../../assets/spicychicken.jpg";
import garlicChickenImg from "../../assets/garlicchicken.jpg";
import pizzaImg from "../../assets/Pizza.jpg";
import margheritaImg from "../../assets/margherita.jpg";
import pepperoniImg from "../../assets/pepperoni.jpg";
import bbqChickenImg from "../../assets/bbqchicken.jpg";
import pastaImg from "../../assets/Pasta.jpg";
import alfredoImg from "../../assets/alfredo.jpg";
import pestoImg from "../../assets/pesto.jpg";
import tomatoPastaImg from "../../assets/tomatopasta.jpg";
import burgerImg from "../../assets/Burger.jpg";
import zingerImg from "../../assets/zinger.jpg";
import doubleCheeseImg from "../../assets/doublecheese.jpg";
import veggieBurgerImg from "../../assets/veggieburger.jpg";

const staticMenu = [
  {
    id: 1,
    name: "Grilled Chicken",
    category: "Main Course",
    desc: "Juicy grilled chicken with spices & herbs.",
    img: chickenImg,
    popular: true,
    rating: 4.8,
    prepTime: 25,
    flavors: [
      { name: "Classic Grilled", price: 12.99, desc: "Simple yet delicious grilled chicken.", img: chickenImg },
      { name: "Spicy Grilled", price: 13.99, desc: "Hot and fiery chicken for spice lovers.", img: spicyChickenImg },
      { name: "Garlic Herb", price: 14.49, desc: "Marinated with garlic & fresh herbs.", img: garlicChickenImg }
    ]
  },
  {
    id: 2,
    name: "Pizza",
    category: "Italian",
    desc: "Choose from our delicious pizza flavors.",
    img: pizzaImg,
    popular: true,
    rating: 4.9,
    prepTime: 20,
    flavors: [
      { name: "Margherita", price: 8.99, desc: "Classic pizza with fresh mozzarella & basil.", img: margheritaImg },
      { name: "Pepperoni", price: 10.99, desc: "Topped with spicy pepperoni & mozzarella.", img: pepperoniImg },
      { name: "BBQ Chicken", price: 12.49, desc: "Tangy BBQ sauce with grilled chicken & onions.", img: bbqChickenImg }
    ]
  },
  {
    id: 3,
    name: "Pasta",
    category: "Italian",
    desc: "Creamy pasta with parmesan cheese.",
    img: pastaImg,
    rating: 4.7,
    prepTime: 15,
    flavors: [
      { name: "Alfredo", price: 10.49, desc: "Rich creamy white sauce with parmesan.", img: alfredoImg },
      { name: "Pesto Pasta", price: 11.49, desc: "Fresh basil pesto with olive oil.", img: pestoImg },
      { name: "Tomato Pasta", price: 9.99, desc: "Zesty tomato sauce with Italian herbs.", img: tomatoPastaImg }
    ]
  },
  {
    id: 4,
    name: "Burger",
    category: "Fast Food",
    desc: "Classic burger served with fries.",
    img: burgerImg,
    rating: 4.6,
    prepTime: 12,
    flavors: [
      { name: "Classic Burger", price: 8.99, desc: "Beef patty, cheese, and fresh veggies.", img: zingerImg },
      { name: "Double Cheese", price: 10.49, desc: "Double layers of cheese and beef patty.", img: doubleCheeseImg },
      { name: "Veggie Burger", price: 7.99, desc: "Healthy veggie patty with fresh toppings.", img: veggieBurgerImg }
    ]
  }
];

const fallbackImg = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/images/placeholder.jpg`;

// Loading Skeleton Component
const MenuCardSkeleton = () => (
  <div className="bg-white rounded-2xl shadow-lg overflow-hidden animate-pulse">
    <div className="w-full h-48 bg-gray-200"></div>
    <div className="p-5">
      <div className="h-6 bg-gray-200 rounded w-3/4 mb-3"></div>
      <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
      <div className="h-4 bg-gray-200 rounded w-2/3 mb-4"></div>
      <div className="flex gap-3">
        <div className="flex-1 h-10 bg-gray-200 rounded-lg"></div>
        <div className="w-16 h-10 bg-gray-200 rounded-lg"></div>
      </div>
    </div>
  </div>
);

export default function Menu() {
  const [menuItems, setMenuItems] = useState([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("all");

  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedFlavor, setSelectedFlavor] = useState(null);
  const [qty, setQty] = useState(1);
  const [stage, setStage] = useState("details");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    message: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const checkoutRef = useRef(null);
  const modalScrollRef = useRef(null);

  // fetch services from backend
  useEffect(() => {
    setMenuLoading(true);
    // Simulate loading for better UX, but use static data
    setTimeout(() => {
      setMenuItems(staticMenu);
      setMenuLoading(false);
    }, 800);
  }, []);

  // lock background scroll when modal open
  useEffect(() => {
    if (selectedItem) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedItem]);

  // Extract unique categories
  const categories = ["all", ...new Set(menuItems.map(item => item.category || "Other").filter(Boolean))];

  // Filter items by category
  const filteredItems = selectedCategory === "all" 
    ? menuItems 
    : menuItems.filter(item => (item.category || "Other") === selectedCategory);

  // helpers
  const getCurrentPrice = () => {
    if (selectedItem?.flavors) {
      return selectedFlavor ? Number(selectedFlavor.price) : Number(selectedItem.flavors[0]?.price || 0);
    }
    return Number(selectedItem?.price || 0);
  };

  const openItem = (item) => {
    setSelectedItem(item);
    setQty(1);
    setSelectedFlavor(item.flavors ? item.flavors[0] : null);
    setFormData({ name: "", address: "", contact: "", message: "" });
    setStage("details");
    setTimeout(() => {
      modalScrollRef.current && (modalScrollRef.current.scrollTop = 0);
    }, 50);
  };

  const handleChange = (e) => setFormData((s) => ({ ...s, [e.target.name]: e.target.value }));

  const handleAddToCart = () => {
    setStage("checkout");
    setTimeout(() => {
      checkoutRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedItem) return;

    if (!formData.name || !formData.phone || !formData.address) {
      alert("Please fill in all required fields (Name, Phone, Address)");
      return;
    }

    const unitPrice = getCurrentPrice();
    const totalPrice = Number((unitPrice * qty).toFixed(2));

    const payload = {
      customerName: formData.name,
      customerEmail: formData.email,
      customerPhone: formData.phone,
      address: formData.address,
      message: formData.message,
      items: [
        {
          service: selectedItem._id || selectedItem.id || selectedItem.slug || selectedItem.name,
          serviceName: selectedItem.name,
          flavorName: selectedFlavor?.name || null,
          qty,
          price: unitPrice,
        },
      ],
      totalPrice,
    };

    try {
      setSubmitting(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Show success message
      alert(`✅ Order placed successfully!\n\n${qty} x ${selectedItem.name}\nTotal: $${totalPrice}\n\nThank you for your order!`);
      
      // reset UI
      setSelectedItem(null);
      setQty(1);
      setSelectedFlavor(null);
      setFormData({ name: "", email: "", phone: "", address: "", message: "" });
      setStage("details");
    } catch (err) {
      console.error(err);
      alert("❌ Failed to place order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const onImgError = (e) => {
    e.currentTarget.src = fallbackImg;
  };

  // Get category icon
  const getCategoryIcon = (category) => {
    switch(category?.toLowerCase()) {
      case 'vegetarian': return <FaLeaf className="text-green-500" />;
      case 'spicy': return <FaFire className="text-red-500" />;
      default: return <FaStar className="text-yellow-500" />;
    }
  };

  return (
    <section id="menu" className="py-16 bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-5xl font-bold text-gray-800 mb-4 flex justify-center items-center gap-3">
              <FaUtensils className="text-primary animate-bounce" />
              Our <span className="text-primary">Delicious Menu</span>
            </h2>
            <p className="text-gray-600 text-xl max-w-2xl mx-auto">
              Explore our carefully crafted dishes made with fresh, high-quality ingredients
            </p>
          </motion.div>

          {/* Category Filter */}
          {categories.length > 1 && (
            <motion.div 
              className="flex flex-wrap justify-center gap-3 mt-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-6 py-2 rounded-full font-medium transition-all duration-300 ${
                    selectedCategory === category
                      ? "bg-primary text-white shadow-lg scale-105"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                >
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </button>
              ))}
            </motion.div>
          )}
        </div>

        {/* Menu Grid */}
        {menuLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <MenuCardSkeleton key={n} />
            ))}
          </div>
        ) : (
          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            {menuError ? (
              <div className="col-span-full text-center py-12">
                <div className="text-6xl mb-4">⚠️</div>
                <h3 className="text-2xl font-semibold text-red-600 mb-2">{menuError}</h3>
                <button 
                  onClick={() => window.location.reload()}
                  className="mt-4 bg-primary text-white px-6 py-2 rounded-full hover:bg-green-600 transition-all"
                >
                  Try Again
                </button>
              </div>
            ) : filteredItems.length > 0 ? (
              filteredItems.map((item, index) => (
                <motion.article
                  key={item._id || item.id || item.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  whileHover={{ y: -8 }}
                  onClick={() => openItem(item)}
                  className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden cursor-pointer group"
                >
                  <div className="relative overflow-hidden">
                    <img
                      src={item.img || `${API_URL}/images/placeholder.jpg`}
                      alt={item.name}
                      onError={onImgError}
                      className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    {item.category && (
                      <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 shadow-lg">
                        {getCategoryIcon(item.category)}
                        <span>{item.category}</span>
                      </div>
                    )}
                    {item.popular && (
                      <div className="absolute top-3 right-3 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 shadow-lg">
                        <FaFire /> Popular
                      </div>
                    )}
                  </div>
                  
                  <div className="p-5">
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">{item.name}</h3>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">{item.desc}</p>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {item.rating && (
                          <div className="flex items-center gap-1 text-sm">
                            <FaStar className="text-yellow-400" />
                            <span className="font-medium">{item.rating}</span>
                          </div>
                        )}
                        {item.prepTime && (
                          <div className="flex items-center gap-1 text-sm text-gray-500">
                            <FaClock />
                            <span>{item.prepTime}min</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="text-lg font-bold text-primary">
                        {item.flavors
                          ? `$${Math.min(...item.flavors.map(f => f.price)).toFixed(2)}`
                          : item.price
                          ? `$${Number(item.price).toFixed(2)}`
                          : "—"}
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openItem(item);
                      }}
                      className="w-full mt-4 flex items-center justify-center gap-2 bg-primary text-white py-2 px-4 rounded-lg hover:bg-green-600 transition-all duration-300 group-hover:shadow-lg"
                    >
                      <FaShoppingCart /> Order Now
                    </button>
                  </div>
                </motion.article>
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <div className="text-6xl mb-4">🍽️</div>
                <h3 className="text-2xl font-semibold text-gray-800 mb-2">No items found</h3>
                <p className="text-gray-600">Check back later for our delicious offerings!</p>
              </div>
            )}
          </motion.div>
        )}

        {/* Delivery Info Banner */}
        {!menuLoading && menuItems.length > 0 && (
          <motion.div 
            className="mt-16 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-2xl p-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div className="flex flex-col items-center">
                <div className="bg-white p-4 rounded-full shadow-lg mb-4">
                  <FaTruck className="text-3xl text-primary" />
                </div>
                <h4 className="font-semibold text-lg">Free Delivery</h4>
                <p className="text-gray-600">On orders over $30</p>
              </div>
              <div className="flex flex-col items-center">
                <div className="bg-white p-4 rounded-full shadow-lg mb-4">
                  <FaClock className="text-3xl text-primary" />
                </div>
                <h4 className="font-semibold text-lg">Fast Delivery</h4>
                <p className="text-gray-600">30-45 minutes</p>
              </div>
              <div className="flex flex-col items-center">
                <div className="bg-white p-4 rounded-full shadow-lg mb-4">
                  <FaCheckCircle className="text-3xl text-primary" />
                </div>
                <h4 className="font-semibold text-lg">Quality Guaranteed</h4>
                <p className="text-gray-600">Fresh ingredients</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Animated Modal */}
        <AnimatePresence>
          {selectedItem && (
            <motion.div
              className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedItem(null)}
            >
              <motion.div
                className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl relative overflow-hidden"
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                transition={{ duration: 0.3, type: "spring", damping: 25 }}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => setSelectedItem(null)}
                  className="absolute top-4 right-4 text-gray-500 hover:text-red-500 z-20 bg-white/90 backdrop-blur-sm p-2 rounded-full shadow-lg transition-all duration-300 hover:scale-110"
                  aria-label="Close"
                >
                  <FaTimes size={20} />
                </button>

                <div
                  ref={modalScrollRef}
                  style={{ maxHeight: "90vh" }}
                  className="overflow-y-auto scroll-smooth"
                >
                  <div className="grid md:grid-cols-2">
                    {/* Left: Image Section */}
                    <div className="relative h-64 md:h-auto">
                      <img
                        src={selectedFlavor?.img || selectedItem.img || `${API_URL}/images/placeholder.jpg`}
                        alt={selectedFlavor?.name || selectedItem.name}
                        onError={onImgError}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                      
                      {/* Mobile close button (visible only on small screens) */}
                      <button
                        onClick={() => setSelectedItem(null)}
                        className="absolute top-4 left-4 md:hidden bg-white/90 backdrop-blur-sm p-2 rounded-full shadow-lg"
                      >
                        <FaChevronLeft className="text-gray-700" />
                      </button>
                    </div>

                    {/* Right: Content Section */}
                    <div className="p-8">
                      <div className="mb-6">
                        <h3 className="text-3xl font-bold text-gray-800 mb-2">{selectedItem.name}</h3>
                        <p className="text-gray-600">{selectedItem.desc}</p>
                      </div>

                      {/* Flavors Section */}
                      {selectedItem.flavors && (
                        <div className="mb-6">
                          <h4 className="font-semibold text-gray-700 mb-3">Choose your option:</h4>
                          <div className="space-y-2">
                            {selectedItem.flavors.map((fl) => (
                              <button
                                key={fl.name}
                                onClick={() => setSelectedFlavor(fl)}
                                className={`w-full text-left p-4 rounded-xl transition-all duration-300 ${
                                  selectedFlavor?.name === fl.name 
                                    ? "bg-primary text-white shadow-lg scale-[1.02]" 
                                    : "bg-gray-50 hover:bg-gray-100"
                                }`}
                              >
                                <div className="flex justify-between items-center">
                                  <div>
                                    <div className="font-semibold">{fl.name}</div>
                                    <div className={`text-sm ${selectedFlavor?.name === fl.name ? "text-white/80" : "text-gray-600"}`}>
                                      {fl.desc}
                                    </div>
                                  </div>
                                  <div className="font-bold text-lg">
                                    ${Number(fl.price).toFixed(2)}
                                  </div>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Quantity Selector */}
                      <div className="mb-8">
                        <h4 className="font-semibold text-gray-700 mb-3">Quantity:</h4>
                        <div className="flex items-center gap-4">
                          <button
                            onClick={() => setQty((p) => Math.max(1, p - 1))}
                            className="bg-gray-200 p-3 rounded-full hover:bg-gray-300 transition-all duration-300 hover:scale-110"
                          >
                            <FaMinus />
                          </button>
                          <span className="text-2xl font-bold w-12 text-center">{qty}</span>
                          <button
                            onClick={() => setQty((p) => p + 1)}
                            className="bg-gray-200 p-3 rounded-full hover:bg-gray-300 transition-all duration-300 hover:scale-110"
                          >
                            <FaPlus />
                          </button>
                          <div className="ml-auto text-2xl font-bold text-primary">
                            ${(getCurrentPrice() * qty).toFixed(2)}
                          </div>
                        </div>
                      </div>

                      {/* Stage Content */}
                      <AnimatePresence mode="wait">
                        {stage === "details" ? (
                          <motion.div
                            key="details"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            transition={{ duration: 0.3 }}
                          >
                            <button
                              onClick={handleAddToCart}
                              className="w-full bg-primary text-white py-4 rounded-xl font-semibold text-lg hover:bg-green-600 transition-all duration-300 hover:shadow-lg hover:scale-[1.02] flex items-center justify-center gap-3"
                            >
                              <FaShoppingCart /> Add to Cart
                            </button>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="checkout"
                            ref={checkoutRef}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.3 }}
                          >
                            <button
                              onClick={() => setStage("details")}
                              className="mb-4 text-primary hover:underline flex items-center gap-2"
                            >
                              <FaChevronLeft /> Back to details
                            </button>

                            <form onSubmit={handleSubmit} className="space-y-4">
                              <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Your full name *"
                                required
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                              />
                              <input
                                type="text"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                placeholder="Delivery address *"
                                required
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                              />
                              <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Your email (optional)"
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                              />
                              <input
                                type="text"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="Phone number *"
                                required
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                              />
                              <textarea
                                name="message"
                                value={formData.message}
                                onChange={handleChange}
                                placeholder="Special instructions (optional)"
                                rows="3"
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none"
                              />

                              <button
                                type="submit"
                                disabled={submitting}
                                className="w-full bg-primary text-white py-4 rounded-xl font-semibold text-lg hover:bg-green-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {submitting ? "Placing Order..." : "Confirm Order"}
                              </button>
                            </form>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}