import express from 'express';
import * as pdfController from '../controller/pdfController.js';
const router = express.Router();

// Upload PDF for a project
router.post('/upload', pdfController.uploadPDF);

// Get PDF by ID
router.get('/:id', pdfController.getPDF);

// List PDFs for a project
router.get('/project/:projectId', pdfController.listProjectPDFs);

// Delete PDF
router.delete('/:id', pdfController.deletePDF);

export default router;