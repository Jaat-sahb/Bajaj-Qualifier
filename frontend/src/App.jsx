import React, { useState, useEffect, useRef } from 'react';

// Options available for multi-select filtering
const FILTER_OPTIONS = [
  { id: 'alphabets', label: 'Alphabets', key: 'alphabets' },
  { id: 'numbers', label: 'Numbers', key: 'numbers' },
  { id: 'highest_lowercase_alphabet', label: 'Highest lowercase alphabet', key: 'highest_lowercase_alphabet' }
];

function App() {
  const [jsonInput, setJsonInput] = useState(
    '{\n  "data": ["M", "1", "334", "4", "B", "Z", "a", "7"]\n}'
  );
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState(null);
  const [selectedFilters, setSelectedFilters] = useState([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  
  // File upload state variables
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileBase64, setFileBase64] = useState(null);
  const [dragOver, setDragOver] = useState(false);

  const dropdownRef = useRef(null);
  const fileInputRef = useRef(null);

  // Set page title to roll number
  useEffect(() => {
    document.title = "0827CS231101";
  }, []);

  // Handle clicking outside custom dropdown to close it
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Process file reading to base64 format
  const handleFile = (file) => {
    if (!file) return;
    setSelectedFile(file);
    setError(null);

    const reader = new FileReader();
    reader.onloadend = () => {
      setFileBase64(reader.result); // Contains: data:<mime>;base64,<data>
    };
    reader.onerror = () => {
      setError("Failed to process file. Ensure it is a valid, readable format.");
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    handleFile(file);
  };

  const clearSelectedFile = (e) => {
    e.stopPropagation();
    setSelectedFile(null);
    setFileBase64(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Format JSON automatically for a nicer user experience
  const formatJson = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      setJsonInput(JSON.stringify(parsed, null, 2));
      setError(null);
    } catch (err) {
      setError("Invalid JSON format. Check syntax, commas, and double quotes.");
    }
  };

  // Submit request to the backend API
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setResponse(null);

    let parsedPayload;
    try {
      parsedPayload = JSON.parse(jsonInput);
    } catch (err) {
      setError("Invalid JSON input. Please provide a valid JSON object.");
      return;
    }

    // Validate that required 'data' field is present
    if (!parsedPayload.hasOwnProperty('data') || !Array.isArray(parsedPayload.data)) {
      setError("JSON must contain a 'data' array. E.g., { \"data\": [\"A\", \"1\"] }");
      return;
    }

    // Inject base64 string to payload if selected via upload zone
    if (fileBase64) {
      parsedPayload.file_b64 = fileBase64;
    }

    setLoading(true);

    try {
      const apiUrl = import.meta.env.DEV 
        ? 'http://localhost:5000/bfhl' 
        : '/bfhl';

      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(parsedPayload)
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || `Server returned error ${res.status}`);
      }

      const data = await res.json();
      setResponse(data);
      
      // Auto-populate filters if empty, to help the user see outputs immediately
      if (selectedFilters.length === 0) {
        setSelectedFilters(['numbers', 'alphabets', 'highest_lowercase_alphabet']);
      }
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to communicate with API server. Ensure backend is running.");
    } finally {
      setLoading(false);
    }
  };

  // Helper to toggle custom dropdown selection options
  const toggleOption = (optionId) => {
    if (selectedFilters.includes(optionId)) {
      setSelectedFilters(selectedFilters.filter(id => id !== optionId));
    } else {
      setSelectedFilters([...selectedFilters, optionId]);
    }
  };

  // Clear all selected filters
  const clearFilters = (e) => {
    e.stopPropagation();
    setSelectedFilters([]);
  };

  return (
    <div className="app-container">
      {/* Visual background decorations */}
      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>

      <header className="header">
        <h1 className="title">Bajaj Dev Challenge</h1>
        <div className="subtitle">Qualifier Round 1</div>
      </header>

      <form onSubmit={handleSubmit} className="form-group" style={{ gap: '1.25rem' }}>
        <div className="form-group">
          <label htmlFor="json-input" className="label">API Input (JSON Body)</label>
          <div className="textarea-wrapper">
            <textarea
              id="json-input"
              className="textarea"
              placeholder='{ "data": ["A", "B", "1", "2"] }'
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              onBlur={formatJson}
              disabled={loading}
            />
          </div>
        </div>

        {/* Drag-and-drop File Upload Field */}
        <div className="form-group">
          <label className="label">File Attachment (Optional - Sent as Base64)</label>
          <div 
            className={`file-upload-zone ${dragOver ? 'drag-over' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={triggerFileInput}
          >
            <input 
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              style={{ display: 'none' }}
              disabled={loading}
            />
            {selectedFile ? (
              <div className="file-info-container">
                <span className="file-icon">📄</span>
                <div className="file-meta">
                  <span className="file-name">{selectedFile.name}</span>
                  <span className="file-size">{(selectedFile.size / 1024).toFixed(1)} KB</span>
                </div>
                <button 
                  type="button" 
                  className="btn-remove-file" 
                  onClick={clearSelectedFile}
                  disabled={loading}
                  title="Remove file"
                >
                  &times;
                </button>
              </div>
            ) : (
              <div className="upload-prompt">
                <span className="upload-icon">📤</span>
                <span style={{ fontWeight: 600 }}>Drag & drop a file here, or click to browse</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Files are converted to base64 automatically</span>
              </div>
            )}
          </div>
        </div>
        
        {error && (
          <div className="error-message">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          className="btn-submit"
          disabled={loading}
        >
          {loading ? (
            <>
              <div className="spinner"></div>
              <span>Processing...</span>
            </>
          ) : (
            <span>Submit Payload</span>
          )}
        </button>
      </form>

      {/* Render Filter & Response ONLY after a successful API response */}
      {response && response.is_success && (
        <div className="form-group" style={{ animation: 'fadeIn 300ms ease', gap: '1.25rem' }}>
          <div className="form-group">
            <label className="label">Multi Filter</label>
            
            {/* Custom Dropdown Component */}
            <div className="multiselect-container" ref={dropdownRef}>
              <div 
                className={`multiselect-trigger ${dropdownOpen ? 'open' : ''}`}
                onClick={() => setDropdownOpen(!dropdownOpen)}
              >
                {selectedFilters.length === 0 ? (
                  <span className="multiselect-placeholder">Select filter options...</span>
                ) : (
                  <div className="multiselect-chips">
                    {selectedFilters.map(filterId => {
                      const option = FILTER_OPTIONS.find(opt => opt.id === filterId);
                      return (
                        <span key={filterId} className="chip">
                          {option ? option.label : filterId}
                          <button 
                            type="button" 
                            className="chip-close"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleOption(filterId);
                            }}
                          >
                            &times;
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}
                
                {selectedFilters.length > 0 && (
                  <button 
                    type="button" 
                    className="multiselect-clear"
                    onClick={clearFilters}
                    title="Clear all"
                  >
                    &times;
                  </button>
                )}
                
                <span className={`multiselect-arrow ${dropdownOpen ? 'open' : ''}`}>▼</span>
              </div>

              {dropdownOpen && (
                <ul className="multiselect-options">
                  {FILTER_OPTIONS.map(option => {
                    const isSelected = selectedFilters.includes(option.id);
                    return (
                      <li 
                        key={option.id}
                        className={`multiselect-option ${isSelected ? 'selected' : ''}`}
                        onClick={() => toggleOption(option.id)}
                      >
                        <span>{option.label}</span>
                        {isSelected && <span className="checkmark">✓</span>}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* Filtered Response Display */}
          <div className="output-section">
            <h3 className="output-title">Filtered Response</h3>
            
            {selectedFilters.includes('numbers') && (
              <div className="output-row">
                <span className="output-label">Numbers</span>
                <span className="output-value">
                  {response.numbers && response.numbers.length > 0 
                    ? response.numbers.join(', ') 
                    : 'No numbers found'}
                </span>
              </div>
            )}

            {selectedFilters.includes('alphabets') && (
              <div className="output-row">
                <span className="output-label">Alphabets</span>
                <span className="output-value">
                  {response.alphabets && response.alphabets.length > 0 
                    ? response.alphabets.join(', ') 
                    : 'No alphabets found'}
                </span>
              </div>
            )}

            {selectedFilters.includes('highest_lowercase_alphabet') && (
              <div className="output-row">
                <span className="output-label">Highest Lowercase Alphabet</span>
                <span className="output-value">
                  {response.highest_lowercase_alphabet && response.highest_lowercase_alphabet.length > 0 
                    ? response.highest_lowercase_alphabet.join(', ') 
                    : 'No lowercase alphabets found'}
                </span>
              </div>
            )}

            {selectedFilters.length === 0 && (
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'center', padding: '1rem 0' }}>
                Select one or more filters above to display response data.
              </div>
            )}
          </div>

          {/* Secondary Response Details Card (for visual excellence and comprehensive response viewing) */}
          <div className="output-section" style={{ background: 'rgba(0,0,0,0.1)' }}>
            <h3 className="output-title" style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              Response Details & Metadata
            </h3>
            <div className="meta-details">
              <div className="meta-card">
                <span className="meta-label">User ID</span>
                <span className="meta-value">{response.user_id}</span>
              </div>
              <div className="meta-card">
                <span className="meta-label">Roll Number</span>
                <span className="meta-value">{response.roll_number}</span>
              </div>
              <div className="meta-card">
                <span className="meta-label">Email</span>
                <span className="meta-value" style={{ wordBreak: 'break-all', fontSize: '0.75rem' }}>{response.email}</span>
              </div>
              <div className="meta-card">
                <span className="meta-label">Prime Found?</span>
                <span className="meta-value" style={{ color: response.is_prime_found ? 'var(--success)' : 'var(--text-secondary)' }}>
                  {response.is_prime_found ? 'Yes' : 'No'}
                </span>
              </div>
            </div>
            {response.file_valid !== undefined && (
              <div className="meta-details" style={{ marginTop: '0.25rem' }}>
                <div className="meta-card">
                  <span className="meta-label">File Valid?</span>
                  <span className="meta-value" style={{ color: response.file_valid ? 'var(--success)' : 'var(--error)' }}>
                    {response.file_valid ? 'Valid File' : 'No Valid File'}
                  </span>
                </div>
                {response.file_valid && (
                  <>
                    <div className="meta-card">
                      <span className="meta-label">MIME Type</span>
                      <span className="meta-value">{response.file_mime_type}</span>
                    </div>
                    <div className="meta-card">
                      <span className="meta-label">File Size</span>
                      <span className="meta-value">{response.file_size_kb} KB</span>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
