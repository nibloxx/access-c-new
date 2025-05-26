


import React, { useEffect, useState } from "react";
import { axiosInstance } from "../utils/axios";

const FileManager = ({ projectId, mode = 'upload', setShowPDFManager }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [pdfs, setPdfs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  console.log(JSON.stringify(pdfs));

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file && file.type === "application/pdf") {
      setSelectedFile(file);
      setError(null);
    } else {
      setError("Please select a valid PDF file");
      setSelectedFile(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError("Please select a file first");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("pdf", selectedFile);
    formData.append("projectId", projectId);

    try {
      await axiosInstance.post("/pdfs/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      setSelectedFile(null);
      setError(null);
      setShowPDFManager(false);
    } catch (err) {
      setError("Failed to upload PDF");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPDFs = async (projectId) => {
    try {
      const response = await axiosInstance.get(`/pdfs/project/${projectId}`);
      setPdfs(response.data.files);
    } catch (err) {
      setError("Failed to fetch PDFs");
      console.error(err);
    }
  };

  const handleViewPDF = (path) => {
    const pdfUrl = `http://localhost:5000/${path.replace(/\\/g, "/")}`;
    window.open(pdfUrl, '_blank');
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredPdfs = pdfs.filter(pdf =>
    pdf.originalName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pdf.filename?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    if (projectId) {
      fetchPDFs(projectId);
    }
  }, [projectId]);

  // PDF Icon Component
  const PDFIcon = () => (
    <svg className="w-8 h-8 text-red-500" fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
    </svg>
  );

  // Download Icon Component
  const DownloadIcon = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  );

  // External Link Icon Component
  const ExternalLinkIcon = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
    </svg>
  );

  // Search Icon Component
  const SearchIcon = () => (
    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  );

  return (
    <div className="container mx-auto p-6">
      {/* Upload Mode */}
      {mode === 'upload' && (
        <div className="mb-8 p-6 border rounded-xl bg-white shadow-sm">
          <h3 className="text-xl font-semibold mb-4 text-gray-800">Upload PDF</h3>
          <div className="flex items-center gap-4">
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileChange}
              className="border-2 border-dashed border-gray-300 p-3 rounded-lg hover:border-blue-400 transition-colors"
            />
            <button
              onClick={handleUpload}
              disabled={loading || !selectedFile}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {loading ? "Uploading..." : "Upload"}
            </button>
          </div>
          {error && <p className="text-red-500 mt-3 font-medium">{error}</p>}
        </div>
      )}

      {/* View Mode */}
      {mode === 'view' && (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200">
          {/* Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-bold text-gray-800">PDF Documents</h3>
              <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                {filteredPdfs.length} document{filteredPdfs.length !== 1 ? 's' : ''}
              </span>
            </div>
            
            {/* Search Bar */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <SearchIcon />
              </div>
              <input
                type="text"
                placeholder="Search documents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {loading && (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-600">Loading documents...</span>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-red-800 font-medium">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {!loading && filteredPdfs.length === 0 && !error && (
              <div className="text-center py-12">
                <PDFIcon />
                <h3 className="mt-4 text-lg font-medium text-gray-900">No PDF documents found</h3>
                <p className="mt-2 text-gray-500">
                  {searchTerm ? 'Try adjusting your search terms.' : 'Upload your first PDF document to get started.'}
                </p>
              </div>
            )}

            {/* PDF Grid */}
            {!loading && filteredPdfs.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPdfs.map((pdf) => (
                  <div
                    key={pdf._id}
                    className="bg-gray-50 rounded-lg border border-gray-200 hover:shadow-md transition-shadow duration-200 overflow-hidden"
                  >
                    {/* PDF Preview/Icon */}
                    <div className="p-6 flex items-center justify-center bg-gradient-to-br from-red-50 to-red-100 border-b">
                      <PDFIcon />
                    </div>

                    {/* PDF Details */}
                    <div className="p-4">
                      <h4 className="font-semibold text-gray-900 truncate mb-2" title={pdf.originalName}>
                        {pdf.originalName || pdf.filename}
                      </h4>
                      
                      <div className="space-y-2 text-sm text-gray-600">
                        <div className="flex justify-between">
                          <span>Uploaded:</span>
                          <span>{formatDate(pdf.uploadDate)}</span>
                        </div>
                        {pdf.size && (
                          <div className="flex justify-between">
                            <span>Size:</span>
                            <span>{formatFileSize(pdf.size)}</span>
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="mt-4 flex gap-2">
                        <button
                          onClick={() => handleViewPDF(pdf.path)}
                          className="flex-1 bg-blue-600 text-white px-3 py-2 rounded-md hover:bg-blue-700 transition-colors font-medium text-sm flex items-center justify-center gap-2"
                        >
                          <ExternalLinkIcon />
                          View
                        </button>
                      
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FileManager;


