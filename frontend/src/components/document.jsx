import React, { useEffect, useState } from "react";
import axios from "../api/axios";
import { useSelector } from "react-redux";

const Documents = () => {
  const selectedWorkspace = useSelector(state => state.workspace.selectedWorkspace);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selectedWorkspace) return;
    setLoading(true);
    axios.get(`/document/list?workspaceId=${selectedWorkspace._id}`)
      .then(res => setDocuments(res.data))
      .catch(() => setDocuments([]))
      .finally(() => setLoading(false));
  }, [selectedWorkspace]);

  return (
    <div>
      <h2>Documents for {selectedWorkspace?.name}</h2>
      {loading && <div>Loading...</div>}
      {!loading && documents.length === 0 && <div>No documents found.</div>}
      <ul>
        {documents.map(doc => (
          <li key={doc._id}>
            {doc.filename}
            <a href={doc.url} target="_blank" rel="noopener noreferrer" style={{ marginLeft: 10 }}>
              View
            </a>
            <a href={doc.url} download style={{ marginLeft: 10 }}>
              Download
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Documents;