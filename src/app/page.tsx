"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "./context/SessionContext";

export default function Home() {
  const router = useRouter();
  const { sessionId, setFileName } = useSession();
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    setError(null);

    const files = e.dataTransfer.files;
    if (files.length === 0) return;

    const file = files[0];

    // Validate PDF file
    if (file.type !== "application/pdf") {
      setError("Please upload a PDF file only.");
      return;
    }

    await uploadFile(file);
  }, [sessionId]);

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];

    if (file.type !== "application/pdf") {
      setError("Please upload a PDF file only.");
      return;
    }

    await uploadFile(file);
  }, [sessionId]);

  const uploadFile = async (file: File) => {
    setIsUploading(true);
    setUploadProgress(0);
    setError(null);

    try {
      // Simulate progress for UX
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => Math.min(prev + 10, 90));
      }, 200);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("sessionId", sessionId);

      const response = await fetch("/api/n8n/upload-pdf", {
        method: "POST",
        body: formData,
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      // If status is 200, treat as success
      if (response.ok) {
        // Store file name
        setFileName(file.name);

        // Smooth transition to chat
        setTimeout(() => {
          router.push("/chat");
        }, 500);
      } else {
        throw new Error("Upload failed");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload file. Please try again.");
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="page-transition w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-text-main mb-3">
            📚 Study Buddy
          </h1>
          <p className="text-text-muted text-lg">
            Your intelligent document assistant
          </p>
        </div>

        {/* Upload Zone */}
        <div
          className={`upload-zone rounded-2xl p-12 text-center cursor-pointer ${isDragOver ? "drag-over" : ""
            } ${isUploading ? "pointer-events-none opacity-75" : ""}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => document.getElementById("file-input")?.click()}
        >
          <input
            id="file-input"
            type="file"
            accept=".pdf"
            className="hidden"
            onChange={handleFileSelect}
            disabled={isUploading}
          />

          {isUploading ? (
            <div className="space-y-4">
              <div className="w-16 h-16 mx-auto border-4 border-primary border-t-transparent rounded-full animate-spin" />
              <p className="text-primary font-medium text-lg">
                Processing your document...
              </p>
              <div className="w-full max-w-xs mx-auto bg-white rounded-full h-2 overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-300 ease-out"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-text-muted text-sm">{uploadProgress}%</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="w-20 h-20 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
                <svg
                  className="w-10 h-10 text-primary"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
              </div>
              <div>
                <p className="text-xl font-semibold text-text-main mb-2">
                  Drop your PDF lecture notes here to start
                </p>
                <p className="text-text-muted">
                  or click to browse your files
                </p>
              </div>
              <div className="flex items-center justify-center gap-2 text-sm text-text-muted">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>PDF files only</span>
              </div>
            </div>
          )}
        </div>

        {/* Error Toast */}
        {error && (
          <div className="mt-4 p-4 bg-error/10 border border-error/20 rounded-lg text-error text-center animate-pulse">
            {error}
          </div>
        )}

        {/* Footer */}
        <p className="text-center text-text-muted text-sm mt-8">
          Powered by AI • Your documents are processed securely
        </p>
      </div>
    </div>
  );
}
