import React, { useState } from 'react';
import { Image, Video, X, Download, Eye } from 'lucide-react';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const MediaViewer = ({ mediaFiles = [], reportId }) => {
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (!mediaFiles || mediaFiles.length === 0) {
    return null;
  }

  const openMedia = (media) => {
    setSelectedMedia(media);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setSelectedMedia(null);
    setIsModalOpen(false);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getMediaUrl = (filename) => `${BACKEND_URL}/api/media/${filename}`;

  const downloadFile = (media) => {
    const link = document.createElement('a');
    link.href = getMediaUrl(media.filename);
    link.download = media.original_filename;
    link.click();
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center space-x-2">
        <div className="flex items-center space-x-1">
          <Image className="h-4 w-4 text-blue-400" />
          <Video className="h-4 w-4 text-purple-400" />
        </div>
        <span className="text-white/90 font-medium text-sm">
          Evidence ({mediaFiles.length} file{mediaFiles.length > 1 ? 's' : ''})
        </span>
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {mediaFiles.map((media, index) => (
          <div key={media.filename || index} className="relative group">
            <div className="aspect-square bg-white/5 border border-white/20 rounded-lg overflow-hidden">
              {media.file_type === 'image' ? (
                <img
                  src={getMediaUrl(media.filename)}
                  alt={media.original_filename}
                  className="w-full h-full object-cover cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => openMedia(media)}
                />
              ) : (
                <div 
                  className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-white/10 transition-colors"
                  onClick={() => openMedia(media)}
                >
                  <Video className="h-8 w-8 text-purple-400 mb-2" />
                  <span className="text-white/70 text-xs text-center px-1">
                    {media.original_filename}
                  </span>
                </div>
              )}
              
              {/* Overlay with actions */}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => openMedia(media)}
                  className="text-white hover:bg-white/20 h-8 w-8 p-0"
                >
                  <Eye className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => downloadFile(media)}
                  className="text-white hover:bg-white/20 h-8 w-8 p-0"
                >
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div className="mt-1 text-xs text-white/60 text-center">
              {formatFileSize(media.file_size)}
            </div>
          </div>
        ))}
      </div>

      {/* Media Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] bg-slate-900 border-white/20">
          <DialogHeader className="flex flex-row items-center justify-between">
            <DialogTitle className="text-white">
              {selectedMedia?.original_filename}
            </DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={closeModal}
              className="text-white hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogHeader>
          
          {selectedMedia && (
            <div className="space-y-4">
              <div className="flex justify-center">
                {selectedMedia.file_type === 'image' ? (
                  <img
                    src={getMediaUrl(selectedMedia.filename)}
                    alt={selectedMedia.original_filename}
                    className="max-w-full max-h-[60vh] object-contain"
                  />
                ) : (
                  <video
                    src={getMediaUrl(selectedMedia.filename)}
                    controls
                    className="max-w-full max-h-[60vh]"
                  >
                    Your browser does not support the video tag.
                  </video>
                )}
              </div>
              
              <div className="flex items-center justify-between bg-white/5 p-4 rounded-lg">
                <div className="text-white/80 text-sm">
                  <p><strong>File:</strong> {selectedMedia.original_filename}</p>
                  <p><strong>Type:</strong> {selectedMedia.mime_type}</p>
                  <p><strong>Size:</strong> {formatFileSize(selectedMedia.file_size)}</p>
                  {selectedMedia.upload_timestamp && (
                    <p><strong>Uploaded:</strong> {new Date(selectedMedia.upload_timestamp).toLocaleString()}</p>
                  )}
                </div>
                
                <Button
                  onClick={() => downloadFile(selectedMedia)}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MediaViewer;