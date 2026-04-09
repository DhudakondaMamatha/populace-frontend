import { useState, useRef, DragEvent } from 'react';
import { BulkUploadResponse } from '../../models/staff.types';
import { staffApi } from '../../api/staff.api';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { useToastStore } from '../../stores';
import styles from './BulkUploadModal.module.css';

interface BulkUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

type UploadState = 'idle' | 'uploading' | 'success' | 'error';

export function BulkUploadModal({ isOpen, onClose, onSuccess }: BulkUploadModalProps) {
  const { showSuccess, showError } = useToastStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [state, setState] = useState<UploadState>('idle');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [response, setResponse] = useState<BulkUploadResponse | null>(null);

  function resetState() {
    setState('idle');
    setSelectedFile(null);
    setResponse(null);
    setIsDragging(false);
  }

  function handleClose() {
    resetState();
    onClose();
  }

  async function handleDownloadSample() {
    try {
      const blob = await staffApi.downloadBulkUploadSample();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'staff-upload-sample.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      showError('Failed to download sample file');
    }
  }

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith('.csv')) {
      setSelectedFile(file);
    } else {
      showError('Please select a CSV file');
    }
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  }

  function handleBrowseClick() {
    fileInputRef.current?.click();
  }

  async function handleUpload() {
    if (!selectedFile) return;

    setState('uploading');

    try {
      const result = await staffApi.bulkUpload(selectedFile);
      setResponse(result);

      if (result.success) {
        setState('success');
        showSuccess(`Successfully created ${result.createdCount} staff members`);
      } else {
        setState('error');
      }
    } catch (err: unknown) {
      setState('error');
      if (err && typeof err === 'object' && 'response' in err) {
        const axiosErr = err as { response?: { data?: BulkUploadResponse } };
        if (axiosErr.response?.data) {
          setResponse(axiosErr.response.data);
        } else {
          showError('Upload failed. Please try again.');
        }
      } else {
        showError('Upload failed. Please try again.');
      }
    }
  }

  function handleSuccessClose() {
    onSuccess();
    handleClose();
  }

  function handleTryAgain() {
    resetState();
  }

  function downloadErrorReport() {
    if (!response?.errors) return;

    const headers = ['Row', 'Column', 'Value', 'Error Code', 'Message'];
    const rows = response.errors.map((e) => [
      e.row.toString(),
      e.column || '',
      e.value || '',
      e.errorCode,
      e.message,
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.map((c) => `"${c}"`).join(','))].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'upload-errors.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Bulk Upload Staff" size="lg">
      <div className={styles.content}>
        {state === 'idle' && (
          <>
            <p className={styles.description}>
              Upload a CSV file to create multiple staff members at once. All rows must be valid for
              the upload to succeed.
            </p>

            <button type="button" className={styles.downloadButton} onClick={handleDownloadSample}>
              <DownloadIcon />
              Download Sample CSV
            </button>

            <div
              className={`${styles.dropZone} ${isDragging ? styles.dragging : ''} ${selectedFile ? styles.hasFile : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={handleBrowseClick}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileSelect}
                className={styles.fileInput}
              />
              {selectedFile ? (
                <div className={styles.selectedFile}>
                  <FileIcon />
                  <span className={styles.fileName}>{selectedFile.name}</span>
                  <span className={styles.fileSize}>
                    ({(selectedFile.size / 1024).toFixed(1)} KB)
                  </span>
                </div>
              ) : (
                <>
                  <UploadIcon />
                  <p className={styles.dropText}>Drag & drop your CSV file here</p>
                  <p className={styles.dropSubtext}>or click to browse</p>
                  <p className={styles.fileLimitText}>Maximum file size: 5MB</p>
                </>
              )}
            </div>

            <div className={styles.actions}>
              <Button variant="secondary" onClick={handleClose}>
                Cancel
              </Button>
              <Button variant="primary" onClick={handleUpload} disabled={!selectedFile}>
                Upload & Validate
              </Button>
            </div>
          </>
        )}

        {state === 'uploading' && (
          <div className={styles.loadingState}>
            <div className={styles.spinner} />
            <p>Processing upload...</p>
            <p className={styles.loadingSubtext}>Validating and creating staff members</p>
          </div>
        )}

        {state === 'success' && response && (
          <div className={styles.successState}>
            <div className={styles.successIcon}>
              <CheckIcon />
            </div>
            <h3>Upload Successful</h3>
            <p className={styles.successMessage}>
              {response.createdCount} staff member{response.createdCount !== 1 ? 's' : ''} created
              successfully
            </p>
            <div className={styles.actions}>
              <Button variant="secondary" onClick={handleTryAgain}>
                Upload More
              </Button>
              <Button variant="primary" onClick={handleSuccessClose}>
                View Staff List
              </Button>
            </div>
          </div>
        )}

        {state === 'error' && !response && (
          <div className={styles.errorState}>
            <div className={styles.errorIcon}>
              <XIcon />
            </div>
            <h3>Upload Failed</h3>
            <p className={styles.errorMessage}>
              An unexpected error occurred. Please try again.
            </p>
            <div className={styles.actions}>
              <Button variant="primary" onClick={handleTryAgain}>
                Try Again
              </Button>
            </div>
          </div>
        )}

        {state === 'error' && response && (
          <div className={styles.errorState}>
            <div className={styles.errorIcon}>
              <XIcon />
            </div>
            <h3>Validation Errors Found</h3>
            <p className={styles.errorMessage}>
              {response.errorCount} error{response.errorCount !== 1 ? 's' : ''} in {response.totalRows}{' '}
              row{response.totalRows !== 1 ? 's' : ''}. No records were created.
            </p>
            <p className={styles.errorSubtext}>Please fix the errors below and try again.</p>

            <div className={styles.errorTableWrapper}>
              <table className={styles.errorTable}>
                <thead>
                  <tr>
                    <th>Row</th>
                    <th>Column</th>
                    <th>Value</th>
                    <th>Error</th>
                  </tr>
                </thead>
                <tbody>
                  {response.errors.slice(0, 10).map((error, index) => (
                    <tr key={index}>
                      <td>{error.row}</td>
                      <td>{error.column || '-'}</td>
                      <td className={styles.valueCell}>{error.value || '(empty)'}</td>
                      <td>{error.message}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {response.errors.length > 10 && (
                <p className={styles.moreErrors}>
                  And {response.errors.length - 10} more error{response.errors.length - 10 !== 1 ? 's' : ''}...
                </p>
              )}
            </div>

            <div className={styles.actions}>
              <Button variant="secondary" onClick={downloadErrorReport}>
                Download Error Report
              </Button>
              <Button variant="primary" onClick={handleTryAgain}>
                Try Again
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

function DownloadIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M8 12L3 7h3V2h4v5h3l-5 5z"
        fill="currentColor"
      />
      <path d="M2 14h12v1H2v-1z" fill="currentColor" />
    </svg>
  );
}

function UploadIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M24 8l-10 10h6v12h8V18h6L24 8z"
        fill="#9CA3AF"
      />
      <path d="M8 36h32v4H8v-4z" fill="#9CA3AF" />
    </svg>
  );
}

function FileIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M4 2h8l4 4v12a2 2 0 01-2 2H4a2 2 0 01-2-2V4a2 2 0 012-2z"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="none"
      />
      <path d="M12 2v4h4" stroke="currentColor" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M8 16l6 6 10-12"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function XIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M10 10l12 12M22 10L10 22"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
