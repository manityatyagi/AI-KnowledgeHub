// import { useSelector } from 'react-redux';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import { Button } from '@/components/ui/button';
// import { Plus, Users, FileText } from 'lucide-react';
// import { selectAllWorkspaces } from '@/features/workspace/workspaceSlice';
// import CreateWorkspaceModal from './CreateWorkspaceModal';

// const WorkspaceList = () => {
//   const workspaces = useSelector(selectAllWorkspaces);
//   const [showCreateModal, setShowCreateModal] = useState(false);

//   return (
//     <div className="space-y-6">
//       <div className="flex justify-between items-center">
//         <h1 className="text-3xl font-bold">Your Workspaces</h1>
//         <Button onClick={() => setShowCreateModal(true)}>
//           <Plus className="mr-2 h-4 w-4" />
//           New Workspace
//         </Button>
//       </div>

//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//         {workspaces.map((workspace) => (
//           <Card key={workspace.id} className="hover:shadow-lg transition-shadow">
//             <CardHeader>
//               <CardTitle className="flex items-center justify-between">
//                 {workspace.name}
//                 <span className="text-sm font-normal text-muted-foreground">
//                   {workspace.role}
//                 </span>
//               </CardTitle>
//             </CardHeader>
//             <CardContent>
//               <div className="space-y-2 text-sm text-muted-foreground">
//                 <div className="flex items-center">
//                   <Users className="mr-2 h-4 w-4" />
//                   {workspace.memberCount} members
//                 </div>
//                 <div className="flex items-center">
//                   <FileText className="mr-2 h-4 w-4" />
//                   {workspace.documentCount} documents
//                 </div>
//               </div>
//               <Button className="w-full mt-4" asChild>
//                 <a href={`/workspace/${workspace.id}`}>Open Workspace</a>
//               </Button>
//             </CardContent>
//           </Card>
//         ))}
//       </div>

//       <CreateWorkspaceModal
//         open={showCreateModal}
//         onOpenChange={setShowCreateModal}
//       />
//     </div>
//   );
// };

// export default WorkspaceList;

import React, { useEffect, useState } from "react";
import { FaPlus, FaFolderOpen, FaCheck } from "react-icons/fa";
import axios from "../api/axios";
import SkeletonLoader from "./feedback/skeletonloader";
import "../../workspacelist.css";

const WorkspaceList = ({ selectedWorkspace, setSelectedWorkspace }) => {
  const [workspaces, setWorkspaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [showInput, setShowInput] = useState(false);

  useEffect(() => {
    axios.get("/workspace")
      .then(res => {
        setWorkspaces(res.data);
        if (res.data.length && !selectedWorkspace) {
          setSelectedWorkspace(res.data[0]);
        }
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line
  }, []);

  const handleAddWorkspace = async () => {
    if (!newName.trim()) return;
    const res = await axios.post("/workspace", { name: newName });
    setWorkspaces([...workspaces, res.data]);
    setNewName("");
    setShowInput(false);
    setSelectedWorkspace(res.data);
  };

  return (
    <div className="workspace-list-container">
      <div className="workspace-header">
        <h2>Workspaces</h2>
        <button className="add-btn" onClick={() => setShowInput(!showInput)}>
          <FaPlus />
        </button>
      </div>
      {showInput && (
        <div className="add-workspace-row">
          <input
            type="text"
            value={newName}
            onChange={e => setNewName(e.target.value)}
            placeholder="Workspace name"
            autoFocus
          />
          <button onClick={handleAddWorkspace}>Add</button>
        </div>
      )}
      <ul className="workspace-list">
        {loading ? (
          <SkeletonLoader count={4} />
        ) : (
          workspaces.map(ws => (
            <li
              key={ws._id}
              className={`workspace-item${selectedWorkspace && ws._id === selectedWorkspace._id ? " selected" : ""}`}
              onClick={() => setSelectedWorkspace(ws)}
            >
              <FaFolderOpen />
              <span>{ws.name}</span>
              {selectedWorkspace && ws._id === selectedWorkspace._id && (
                <FaCheck style={{ marginLeft: "auto", color: "#eebbc3" }} />
              )}
            </li>
          ))
        )}
      </ul>
    </div>
  );
};

export default WorkspaceList;