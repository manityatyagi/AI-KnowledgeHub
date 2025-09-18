import { useState, useEffect } from 'react';
import axios from '../api/axios';

const Documents = () => {
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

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
        <h2>Upload New Document</h2>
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
                <div className="document-icon">
                  {/* Icon based on file type */}
                  📄
                </div>
                <div className="document-info">
                  <h3>{doc.filename}</h3>
                  <p>Type: {doc.mimetype || 'Unknown'}</p>
                  <p>Size: {Math.round(doc.size / 1024)} KB</p>
                  <p>Uploaded: {new Date(doc.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="document-actions">
                  <button className="view-button">View</button>
                  <button 
                    className="delete-button"
                    onClick={() => handleDeleteDocument(doc._id)}
                  >
                    Delete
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