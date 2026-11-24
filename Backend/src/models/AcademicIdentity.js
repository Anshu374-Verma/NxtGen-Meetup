const mongoose = require("mongoose");

const academicIdentitySchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },

        university: {
            type: String,
            required: true,
            trim: true
        },

        college: {
            type: String,
            required: true,
            trim: true
        },

        department: {
            type: String,
            required: true,
            trim: true
        },

        batchYear: {
            type: Number,
            required: true
        },

        rollNumber: {
            type: String,
            trim: true
        }
    },
    {
        timestamps: true
    }
);

const AcademicIdentity = mongoose.model(
    "AcademicIdentity",
    academicIdentitySchema
);

module.exports = AcademicIdentity;