import { subscribe } from 'diagnostics_channel';
import mongoose from 'mongoose';

const subSchema = new mongoose.Schema({
    freeTier: {
        type: String,
        enum: ['free','pro','pro plus'],
        required: true
    },
    aiCredits: {
        type: Number,
        default: 10
    },
    aiCreditResetAt: {
        type: Date,
        default: Date.now
    },
    customerId: {
        type: String,
        required: true,
    },
    maxUploadSize: {
        type: Number,
        default: '10MB'
    },
    maxWorkspaces: {
        type: Number,
        min: 1,
        max: 5,
        required: true
    }
}, {timestamps: true});

// subSchema.pre('save', async( aiCredits ) => {
//      if(this.isModified(aiCredits)) {
//         this.aiCredits = new Date(Date.now + 30 )
//      }
// })

export const Subscription = mongoose.model("Subscription", subSchema);