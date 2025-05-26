import multer from 'multer';
import path from 'path';
import fs from 'fs';
import PDF from '../model/PDF.js';

// Configure multer for PDF storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = 'uploads/documents';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({
    storage: storage,
    fileFilter: function (req, file, cb) {
        if (file.mimetype === 'application/pdf') {
            cb(null, true);
        } else {
            cb(new Error('Only PDF files are allowed!'), false);
        }
    },
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    }
}).single('pdf');

// Upload PDF for a project
export const uploadPDF = async (req, res) => {
    upload(req, res, async function (err) {
        if (err instanceof multer.MulterError) {
            return res.status(400).json({ error: err.message });
        } else if (err) {
            return res.status(400).json({ error: err.message });
        }
        
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        try {
            const pdf = new PDF({
                filename: req.file.filename,
                originalName: req.file.originalname,
                path: req.file.path,
                project: req.body.projectId,
                uploadedBy: req.user._id // Assuming you have user info in req.user
            });

            await pdf.save();

            res.status(200).json({
                message: 'PDF uploaded successfully',
                file: pdf
            });
        } catch (error) {
            // Delete the uploaded file if database save fails
            fs.unlinkSync(req.file.path);
            res.status(500).json({ error: 'Failed to save PDF information' });
        }
    });
};

// Get PDF by ID
export const getPDF = async (req, res) => {
    try {
        const pdf = await PDF.findById(req.params.id)
            .populate('project', 'name')
            .populate('uploadedBy', 'name');

        if (!pdf) {
            return res.status(404).json({ error: 'PDF not found' });
        }
        console.log(pdf);
        const filePath = path.join(process.cwd(), pdf.path);
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ error: 'PDF file not found' });
        }

        res.sendFile(filePath);
    } catch (error) {
        res.status(500).json({ error: 'Error retrieving PDF' });
    }
};

// List PDFs for a project
export const listProjectPDFs = async (req, res) => {
    try {
        const pdfs = await PDF.find({ project: req.params.projectId })
            .populate('uploadedBy', 'name')
            .sort({ uploadDate: -1 });
        console.log(pdfs);
        res.json({ files: pdfs });
    } catch (error) {
        res.status(500).json({ error: 'Error retrieving PDFs' });
    }
};

// Delete PDF
export const deletePDF = async (req, res) => {
    try {
        const pdf = await PDF.findById(req.params.id);
        
        if (!pdf) {
            return res.status(404).json({ error: 'PDF not found' });
        }

        // Delete the file from storage
        const filePath = path.join(process.cwd(), pdf.path);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        // Delete from database
        await PDF.findByIdAndDelete(req.params.id);

        res.json({ message: 'PDF deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Error deleting PDF' });
    }
}; 