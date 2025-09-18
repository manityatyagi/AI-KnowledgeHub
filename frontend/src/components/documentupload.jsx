// import React, { useRef, useState } from "react";
// import axios from "../api/axios";
// import { useSelector, useDispatch } from "react-redux";
// import { addDocument } from "../store/slices/documentSlice";

// const DocumentUpload = () => {
//   const fileInput = useRef();
//   const [uploading, setUploading] = useState(false);
//   const selectedWorkspace = useSelector(state => state.workspace.selectedWorkspace);
//   const dispatch = useDispatch();

//   const handleFileChange = async (e) => {
//     const file = e.target.files[0];
//     if (!file || !selectedWorkspace) return;
//     setUploading(true);
//     const formData = new FormData();
//     formData.append("document", file);
//     formData.append("workspaceId", selectedWorkspace._id);

//     try {
//       const res = await axios.post("/document/upload", formData, {
//         headers: { "Content-Type": "multipart/form-data" },
//       });
//       dispatch(addDocument(res.data));
//       alert("Document uploaded!");
//     } catch (err) {
//       alert("Upload failed.");
//     }
//     setUploading(false);
//   };

//   return (
//     <div>
//       <button
//         onClick={() => fileInput.current.click()}
//         disabled={uploading || !selectedWorkspace}
//       >
//         {uploading ? "Uploading..." : "Upload Document"}
//       </button>
//       <input
//         type="file"
//         ref={fileInput}
//         style={{ display: "none" }}
//         onChange={handleFileChange}
//         accept=".pdf,.doc,.docx,.txt"
//       />
//     </div>
//   );
// };

// export default DocumentUpload;

import React, { useRef, useState, useEffect } from "react";
import ImageKit from "imagekitio-react";
import axios from "../api/axios";

const ImageKitUpload = ({ onUpload }) => {
  const fileInput = useRef();
  const [auth, setAuth] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    axios.get("/imagekit-auth").then(res => setAuth(res.data));
  }, []);

  const handleUpload = async (event) => {
    const file = event.target.files[0];
    if (!file || !auth) return;
    setUploading(true);

    const imagekit = new window.ImageKit({
      publicKey: auth.publicKey,
      urlEndpoint: process.env.VITE_IMAGEKIT_URL_ENDPOINT,
      authenticationEndpoint: "/api/imagekit-auth",
    });

    imagekit.upload({
      file,
      fileName: file.name,
      tags: ["workspace-doc"],
      useUniqueFileName: true,
    }, function(err, result) {
      setUploading(false);
      if (err) {
        alert("Upload failed!");
      } else {
        alert("Uploaded!");
        onUpload && onUpload(result);
      }
    });
  };

  return (
    <div>
      <button
        onClick={() => fileInput.current.click()}
        disabled={uploading}
      >
        {uploading ? "Uploading..." : "Upload to ImageKit"}
      </button>
      <input
        type="file"
        ref={fileInput}
        style={{ display: "none" }}
        onChange={handleUpload}
        accept=".pdf,.doc,.docx,.txt,.jpg,.png"
      />
    </div>
  );
};

export default ImageKitUpload;