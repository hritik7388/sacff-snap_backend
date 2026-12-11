// src/routes/awsRoutes.ts

import { Router, Request, Response } from "express";
import { awsCredentialController } from "../controllers/awsController";

import { authMiddleware } from "../middlewares/authMiddleware";
import { clientAuthMiddleware } from "../middlewares/authMiddleware";

const router = Router();


const awsCredentialRoutes = new awsCredentialController();


/**
 * @route   GET /api/v1/aws/awsCredentials
 * @desc    Get AWS credentials
 * @access  Private (Super Admin)
 */
router.get('/awsCredentials', clientAuthMiddleware, awsCredentialRoutes.awsCredentials.bind(awsCredentialRoutes));


/**
 * @route   POST /api/v1/aws/uploadProfileImage
 * @desc    Generate S3 presigned URL for uploading profile image or documents
 * @access  Private (Client)
 */
router.post('/uploadProfileImage', clientAuthMiddleware, awsCredentialRoutes.getProfileImageUrl.bind(awsCredentialRoutes));

/**
 * @route   POST /api/v1/aws/readImageUrl
 * @desc    Generate presigned URL to read/download an image from S3 using the key
 * @access  Private (Client)
 */
router.put('/readImageUrl', clientAuthMiddleware, awsCredentialRoutes.generateReadUrl.bind(awsCredentialRoutes)
);
/**
 * @route   POST /api/v1/aws/scaffHoldPdf
 * @desc    Generate presigned URL to read/download a pdf 
 * @access  Private (Client)
 */
router.get('/scaffHoldPdf', clientAuthMiddleware, awsCredentialRoutes.scaffHoldPdf.bind(awsCredentialRoutes))



router.get(
  "/scaffold-qr",
  async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const { scaffId, userType, PJT, requestId } = req.query;

      if (!scaffId || !userType || !PJT || !requestId) {
        res.status(400).send("Invalid QR code");
        return;
      }

      console.log("Scaffold QR scanned:", {
        scaffId,
        userType,
        PJT,
        requestId,
      });

      const playStoreUrl =
        "https://play.google.com/store/apps/details?id=com.domain.scaff_snap";

      res.redirect(302, playStoreUrl);
    } catch (error) {
      console.error("Scaffold QR error:", error);

      res.status(500).json({
        success: false,
        message: "Unable to process QR code",
      });
    }
  },
);


export default router;