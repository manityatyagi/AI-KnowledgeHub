import React, { useState } from "react";
import WorkspaceList from "./workspacelist";
import ChatInterface from "./chatinterface";
import DocumentUpload from "./documentupload";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../../applayout.css";

const AppLayout = () => {
  const [selectedWorkspace, setSelectedWorkspace] = useState(null);

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <WorkspaceList
          selectedWorkspace={selectedWorkspace}
          setSelectedWorkspace={setSelectedWorkspace}
        />
      </aside>
      <main className="main-content">
        <header className="header">
          <h1>AI Workspace</h1>
        </header>
        <section className="content">
          <DocumentUpload
            workspaceId={selectedWorkspace ? selectedWorkspace._id : null}
            onUpload={doc => {
            }}
          />
          <ChatInterface workspaceId={selectedWorkspace ? selectedWorkspace._id : null} />
        </section>
      </main>
      <ToastContainer position="bottom-right" />
    </div>
  );
};

export default AppLayout;