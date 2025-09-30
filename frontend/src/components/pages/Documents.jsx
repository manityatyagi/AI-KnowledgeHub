import { useState, useEffect } from 'react';
import axios from '../../api/axios';
import ImageUploader from '@/components/ImageUploader';
import { Trash2, FileText, Eye } from 'lucide-react';

const Documents = () => {
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedImages, setUploadedImages] = useState([]);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get('/documents');
      setDocuments(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load documents. Please try again.');
      console.error('Error fetching documents:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append('document', selectedFile);

    try {
      setIsUploading(true);
      setUploadProgress(0);

      await axios.post('/documents/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(percentCompleted);
        }
      });

      setSelectedFile(null);
      fetchDocuments();
    } catch (err) {
      setError('Failed to upload document. Please try again.');
      console.error('Error uploading document:', err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteDocument = async (documentId) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;

    try {
      await axios.delete(`/documents/${documentId}`);
      fetchDocuments();
    } catch (err) {
      setError('Failed to delete document. Please try again.');
      console.error('Error deleting document:', err);
    }
  };

  if (isLoading && documents.length === 0) {
    return <div className="loading">Loading your documents...</div>;
  }

  return (
    <div className="documents-container">
      <header className="documents-header">
        <h1>Document Management</h1>
        <p>Upload, view and manage your documents</p>
      </header>

      {error && <div className="error-message">{error}</div>}

      <section className="upload-section">
        <h2 className="flex items-center gap-2">Upload New Document</h2>
        <div className="upload-form">
          <input 
            type="file" 
            onChange={handleFileChange} 
            className="file-input"
            disabled={isUploading}
          />
          <button 
            onClick={handleUpload} 
            disabled={!selectedFile || isUploading}
            className="upload-button"
          >
            {isUploading ? 'Uploading...' : 'Upload'}
          </button>
        </div>
        
        {isUploading && (
          <div className="progress-container">
            <div 
              className="progress-bar" 
              style={{ width: `${uploadProgress}%` }}
            ></div>
            <span className="progress-text">{uploadProgress}%</span>
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Upload Images (ImageKit)</h2>
        <p className="text-gray-600 mb-3">Optimized CDN uploads with previews and progress.</p>
        <ImageUploader onUploaded={(items)=>setUploadedImages(prev=>[...items, ...prev])} />

        {uploadedImages.length > 0 && (
          <div className="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {uploadedImages.map((img, idx) => (
              <a key={idx} href={img.url} target="_blank" rel="noreferrer" className="block group overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-md">
                <img src={img.url} alt={img.name || `image-${idx}`} className="w-full h-40 object-cover" />
                <div className="p-2 text-sm text-gray-700 truncate group-hover:text-gray-900">{img.name || 'Uploaded image'}</div>
              </a>
            ))}
          </div>
        )}
      </section>

      <section className="documents-list-section">
        <h2>Your Documents</h2>
        
        {documents.length === 0 ? (
          <div className="empty-state">
            <p>You don't have any documents yet. Upload your first document to get started!</p>
          </div>
        ) : (
          <div className="documents-grid">
            {documents.map(doc => (
              <div key={doc._id} className="document-card">
                <div className="document-icon"><FileText className="w-6 h-6" /></div>
                <div className="document-info">
                  <h3>{doc.filename}</h3>
                  <p>Type: {doc.mimetype || 'Unknown'}</p>
                  <p>Size: {Math.round(doc.size / 1024)} KB</p>
                  <p>Uploaded: {new Date(doc.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="document-actions">
                  <button className="view-button inline-flex items-center gap-1"><Eye className="w-4 h-4" /> View</button>
                  <button className="delete-button inline-flex items-center gap-1" onClick={() => handleDeleteDocument(doc._id)}>
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Documents;