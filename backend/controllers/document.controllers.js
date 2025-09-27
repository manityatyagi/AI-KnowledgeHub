import Document from "../models/document.model.js";
import Workspace from "../models/workspace.model.js";
import Subscription from "../models/subscription.model.js";
import imagekit from 'imagekit';

const getDocuments = async(req, res) => {
      try {
         const { userId } = req.user.id;
         const workspace = await Workspace.findOne({ createdBy: userId })
                                 .populate("members name");

         if(!workspace.members.some(m => m.userid.toString() === userId.toString())) {
            return res.status(403).json({
               message: 'User is not member of the workspace'
            });
         }

         const documents = await Document.find({ workspaceId: workspace._id }, {$filter: { status: 'completed'} })
                        .sort({ createdAt: -1 }).populate("storedName originalName mimeType size");

         if(!document) {
            return res.status(402).json({
               message: "Documents doesn't belong to the workspace"
            });
         }
           
         res.status(201).json({
            status: documents.status,
            ...documents
         });
      } catch (error) {
         console.error(error.message);
         return res.status(500);
      }
}

const uploadDocument = async(req, res) => {
   try {
      const workspace = await Workspace.findOne({ createdBy: req.user.id }).select('+name +members');
      if(workspace.members.some(m => m.userid.toString() === req.user.id.toString())) {
         return res.status(403).json({
            message: "User doesn't exist in the workspace"
         });
      }
      
      const document = await Document.create({
         originalName: originalName,
         storedName: storedName,
         size: size,
         mimeType: mimeType,
         workspaceId: workspace._id,
         status: 'pending'
      })
      
      res.status(201).json({
         document
      });
   } catch (error) {
      console.error(error.message);
      return res.status(500); 
   }
}     

const getDocument = async(req, res) => {
   try {
      const { documentId } = req.params.id;
      const workspace = await Workspace.findone({ createdBy: req.user.id }).select('+name +members');
      const document = await Document.findById({ _id: documentId }).select('+originalName +mimeType +size +workspaceId +uploadedBy')
      
      if(document.workspaceId.toString() != workspace._id.toString()) {
         return res.status(403).json({
            message: 'Invalid document or workspace'
         });
      }
      const expiryTimestamp = parseInt(new Date().getTime() / 1000, 10) + 300;
      const url = imagekit.url({
         filePath
      })
      

   } catch (error) {
      
   }
}

const deleteDocument = async(req, res) => {
   try {
      const { userId } = req.query; 
      const document = await Document.findByIdAndDelete({ uploadedBy: userId }).
                        select('+originalName +size +uploadedBy');
      if(!document) {
         return res.status(403).json({
            message: "User doesn't have the permission" 
         });
      }

      res.status(204).json({
         message: 'Document deleted successfully',
         status: success
      });
   } catch (error) {
        console.error(error.message);
      return res.status(500); 
   }
}

export { getDocuments, uploadDocument, getDocument, deleteDocument };