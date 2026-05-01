import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiEdit2, FiTrash2, FiPlus, FiImage, FiUpload } from 'react-icons/fi';
import './Products.css';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    price: '',
    capacity: '',
    type: '',
    eggType: '',
    power: '',
    description: '',
    stock: '',
    gstRate: 12,
    image: ''
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/products', {
        headers: { 'x-auth-token': token }
      });
      setProducts(response.data);
    } catch (error) {
      toast.error('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB');
        return;
      }

      // Check file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }

      setImageFile(file);
      
      // Create preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async () => {
    if (!imageFile) return formData.image;

    const uploadData = new FormData();
    uploadData.append('image', imageFile);

    try {
      setUploading(true);
      const token = localStorage.getItem('token');
      const response = await axios.post(
        'http://localhost:5000/api/upload',
        uploadData,
        {
          headers: {
            'x-auth-token': token,
            'Content-Type': 'multipart/form-data'
          }
        }
      );
      return response.data.imageUrl;
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload image');
      return null;
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem('token');
      let imageUrl = formData.image;

      // Upload new image if selected
      if (imageFile) {
        const uploadedUrl = await uploadImage();
        if (uploadedUrl) {
          imageUrl = uploadedUrl;
        }
      }

      const productData = {
        ...formData,
        image: imageUrl,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        gstRate: parseFloat(formData.gstRate)
      };

      const url = editingProduct
        ? `http://localhost:5000/api/products/${editingProduct._id}`
        : 'http://localhost:5000/api/products';

      const method = editingProduct ? 'put' : 'post';

      await axios[method](url, productData, {
        headers: { 'x-auth-token': token }
      });

      toast.success(editingProduct ? 'Product updated!' : 'Product created!');
      setShowModal(false);
      setEditingProduct(null);
      resetForm();
      fetchProducts();
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Failed to save product');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      price: '',
      capacity: '',
      type: '',
      eggType: '',
      power: '',
      description: '',
      stock: '',
      gstRate: 12,
      image: ''
    });
    setImageFile(null);
    setImagePreview('');
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData(product);
    setImagePreview(product.image ? `http://localhost:5000${product.image}` : '');
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:5000/api/products/${id}`, {
          headers: { 'x-auth-token': token }
        });
        toast.success('Product deleted!');
        fetchProducts();
      } catch (error) {
        toast.error('Failed to delete product');
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="products-container">

      <div className="products-header">
        <h1>Products</h1>
        <button
          onClick={() => {
            setEditingProduct(null);
            resetForm();
            setShowModal(true);
          }}
          className="add-btn"
        >
          <FiPlus /> Add Product
        </button>
      </div>

      <div className="table-wrapper">
        <table className="products-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Price</th>
              <th>Capacity</th>
              <th>Type</th>
              <th>Egg Type</th>
              <th>Power</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product._id}>
                <td>
                  <div className="product-image-cell">
                    {product.image ? (
                      <img 
                        src={`http://localhost:5000${product.image}`}
                        alt={product.name}
                        className="product-thumbnail"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.style.display = 'none';
                          e.target.parentElement.innerHTML = `
                            <div class="no-image" style="background:#fee2e2;">
                              <span style="color:#ef4444; font-size:10px;">Error</span>
                            </div>
                          `;
                        }}
                      />
                    ) : (
                      <div className="no-image">
                        <FiImage />
                      </div>
                    )}
                  </div>
                </td>
                <td>{product.name}</td>
                <td>₹{product.price}</td>
                <td>{product.capacity}</td>
                <td>{product.type}</td>
                <td>{product.eggType}</td>
                <td>{product.power}</td>
                <td>{product.stock}</td>
                <td className="action-buttons">
                  <button
                    onClick={() => handleEdit(product)}
                    className="edit-btn"
                    title="Edit Product"
                  >
                    <FiEdit2 />
                  </button>
                  <button
                    onClick={() => handleDelete(product._id)}
                    className="delete-btn"
                    title="Delete Product"
                  >
                    <FiTrash2 />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>

            <form onSubmit={handleSubmit}>
              {/* Image Upload Section */}
              <div className="form-section">
                <label className="section-label">Product Image</label>
                <div className="image-upload-container">
                  <div className="image-preview">
                    {imagePreview ? (
                      <img 
                        src={imagePreview} 
                        alt="Preview" 
                        className="preview-image"
                      />
                    ) : (
                      <div className="preview-placeholder">
                        <FiImage size={40} />
                        <span>No image selected</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="upload-controls">
                    <label htmlFor="image-upload" className="upload-btn">
                      <FiUpload /> Choose Image
                    </label>
                    <input
                      id="image-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      style={{ display: 'none' }}
                    />
                    <span className="file-info">
                      {imageFile ? imageFile.name : 'Max size: 5MB'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    placeholder="Product name"
                  />
                </div>

                <div className="form-group">
                  <label>Price (₹) *</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    required
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                  />
                </div>

                <div className="form-group">
                  <label>Capacity *</label>
                  <input
                    type="text"
                    name="capacity"
                    value={formData.capacity}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g., 60 eggs"
                  />
                </div>

                <div className="form-group">
                  <label>Type *</label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Type</option>
                    <option value="Automatic">Automatic</option>
                    <option value="Manual">Manual</option>
                    <option value="Semi-Automatic">Semi-Automatic</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Egg Type *</label>
                  <select
                    name="eggType"
                    value={formData.eggType}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Egg Type</option>
                    <option value="Chicken">Chicken</option>
                    <option value="Duck">Duck</option>
                    <option value="Quail">Quail</option>
                    <option value="All">All Types</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Power *</label>
                  <input
                    type="text"
                    name="power"
                    value={formData.power}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g., 100W"
                  />
                </div>

                <div className="form-group">
                  <label>Stock *</label>
                  <input
                    type="number"
                    name="stock"
                    value={formData.stock}
                    onChange={handleInputChange}
                    required
                    min="0"
                    placeholder="0"
                  />
                </div>

                <div className="form-group">
                  <label>GST Rate (%) *</label>
                  <input
                    type="number"
                    name="gstRate"
                    value={formData.gstRate}
                    onChange={handleInputChange}
                    required
                    min="0"
                    max="28"
                    step="0.1"
                    placeholder="12"
                  />
                </div>

                <div className="form-group full-width">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="Product description..."
                  ></textarea>
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="cancel-btn"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="save-btn"
                  disabled={uploading}
                >
                  {uploading ? 'Uploading...' : (editingProduct ? 'Update' : 'Create')}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </div>
  );
};

export default Products;