import FileCard from './FileCard';
import { FiInbox } from 'react-icons/fi';

export default function FileGrid({ files, onDelete, onShareUpdate, emptyMessage = "No files uploaded yet." }) {
  if (!files || files.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-gray-50 rounded-xl border border-dashed border-gray-300">
        <div className="p-4 bg-white rounded-full shadow-sm mb-4">
          <FiInbox className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-1">It's empty here</h3>
        <p className="text-sm text-gray-500 text-center max-w-sm">
          {emptyMessage}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {files.map((file) => (
        <FileCard 
          key={file._id} 
          file={file} 
          onDelete={onDelete} 
          onShareUpdate={onShareUpdate} 
        />
      ))}
    </div>
  );
}
