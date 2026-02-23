const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true
    },
    category: {
        type: String,
        required: [true, 'Category is required']
    },
    description: {
        type: String,
        required: [true, 'Description is required']
    },
    location: {
        type: String,
        required: [true, 'Location is required']
    },
    status: {
        type: String,
        enum: ['Pending', 'In Review', 'Resolved'],
        default: 'Pending'
    },
    userEmail: {
        type: String,
        required: [true, 'User email is required'],
        lowercase: true
    },
    userId: {
        type: String,
        required: [true, 'User id is required']
    },
    beforeImage: {
        type: String
    },
    afterImage: {
        type: String
    },
    resolutionNote: {
        type: String
    },
    updatedBy: {
        type: String
    }
}, { timestamps: true });

module.exports = mongoose.model('Complaint', complaintSchema);
