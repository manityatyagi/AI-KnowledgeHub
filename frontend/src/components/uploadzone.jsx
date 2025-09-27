// import { useCallback, useState } from 'react';
// import { useDispatch } from 'react-redux';
// import { useDropzone } from 'react-dropzone';
// import { Button } from '@/components/ui/button';
// import { Card, CardContent } from '@/components/ui/card';
// import { UploadCloud, File, X } from 'lucide-react';
// import { uploadDocument } from '@/features/documents/documentsThunks';

// const UploadZone = ({ workspaceId }) => {
//   const dispatch = useDispatch();
//   const [files, setFiles] = useState([]);
//   const [isUploading, setIsUploading] = useState(false);

//   const onDrop = useCallback((acceptedFiles) => {
//     setFiles(acceptedFiles.map(file => 
//       Object.assign(file, { preview: URL.createObjectURL(file) })
//     ));
//   }, []);

//   const { getRootProps, getInputProps, isDragActive } = useDropzone({
//     onDrop,
//     accept: {
//       'application/pdf': ['.pdf'],
//       'text/plain': ['.txt']
//     },
//     multiple: true
//   });

//   const handleUpload = async () => {
//     setIsUploading(true);
//     try {
//       for (const file of files) {
//         const formData = new FormData();
//         formData.append('file', file);
//         await dispatch(uploadDocument({ workspaceId, formData })).unwrap();
//       }
//       setFiles([]);
//     } catch (error) {
//       console.error('Upload failed:', error);
//     } finally {
//       setIsUploading(false);
//     }
//   };

//   const removeFile = (index) => {
//     setFiles(files.filter((_, i) => i !== index));
//   };

//   return (
//     <Card>
//       <CardContent className="p-6">
//         <div
//           {...getRootProps()}
//           className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
//             isDragActive ? 'border-primary bg-primary/10' : 'border-muted-foreground/25'
//           }`}
//         >
//           <input {...getInputProps()} />
//           <UploadCloud className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
//           <p className="text-muted-foreground">
//             {isDragActive
//               ? 'Drop the files here...'
//               : 'Drag & drop files here, or click to select files'}
//           </p>
//           <p className="text-sm text-muted-foreground mt-2">
//             Supports PDF and TXT files
//           </p>
//         </div>

//         {files.length > 0 && (
//           <div className="mt-6">
//             <h4 className="font-medium mb-4">Selected files:</h4>
//             <div className="space-y-2">
//               {files.map((file, index) => (
//                 <div key={file.name} className="flex items-center justify-between p-3 border rounded-lg">
//                   <div className="flex items-center">
//                     <File className="h-4 w-4 mr-2 text-muted-foreground" />
//                     <span className="text-sm">{file.name}</span>
//                   </div>
//                   <Button
//                     variant="ghost"
//                     size="icon"
//                     onClick={() => removeFile(index)}
//                     disabled={isUploading}
//                   >
//                     <X className="h-4 w-4" />
//                   </Button>
//                 </div>
//               ))}
//             </div>
//             <Button
//               onClick={handleUpload}
//               disabled={isUploading}
//               className="w-full mt-4"
//             >
//               {isUploading ? 'Uploading...' : `Upload ${files.length} file(s)`}
//             </Button>
//           </div>
//         )}
//       </CardContent>
//     </Card>
//   );
// };

// export default UploadZone;

import React, { useRef } from "react";
import { FaUpload } from "react-icons/fa";
import '../../uploadzone.css';

const UploadZone = () => {
  const fileInput = useRef();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    // TODO: Implement upload logic
    alert(`Selected file: ${file.name}`);
  };

  return (
    <button
      className="upload-zone"
      onClick={() => fileInput.current.click()}
      title="Upload file"
    >
      <FaUpload />
      <input
        type="file"
        ref={fileInput}
        style={{ display: "none" }}
        onChange={handleFileChange}
      />
    </button>
  );
};

export default UploadZone;