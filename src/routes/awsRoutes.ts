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

      // ANDROID PLAY STORE
      const playStoreUrl =
        "https://play.google.com/store/apps/details?id=com.domain.scaff_snap";

      // IOS APP STORE
      const appStoreUrl =
        "https://apps.apple.com/app/id6760188574";

      // SCAFFOLD QR DEEP LINK
      const queryParams = new URLSearchParams({
        scaffId: String(scaffId),
        userType: String(userType),
        PJT: String(PJT),
        requestId: String(requestId),
      });

      const deepLink =
        `scaffsnapp://scaffold-qr?${queryParams.toString()}`;

      // HTML RESPONSE
      res.status(200).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8" />
          <meta
            name="viewport"
            content="width=device-width, initial-scale=1.0"
          />

          <title>Opening ScaffSnapp</title>

          <style>
            body {
              font-family: Arial, sans-serif;
              display: flex;
              justify-content: center;
              align-items: center;
              height: 100vh;
              margin: 0;
              flex-direction: column;
              background: #ffffff;
            }

            h2 {
              color: #333;
            }
          </style>
        </head>

        <body>

          <h2>Opening ScaffSnapp...</h2>

          <script>
            const deepLink = ${JSON.stringify(deepLink)};

            const playStoreUrl = ${JSON.stringify(playStoreUrl)};

            const appStoreUrl = ${JSON.stringify(appStoreUrl)};

            const isAndroid = /Android/i.test(navigator.userAgent);

            const isiOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);

            let fallbackTimer;

            // Detect when app opens or browser leaves
            function cancelFallback() {
              if (fallbackTimer) {
                clearTimeout(fallbackTimer);
              }
            }

            document.addEventListener(
              "visibilitychange",
              () => {
                if (document.hidden) {
                  cancelFallback();
                }
              }
            );

            window.addEventListener("pagehide", cancelFallback);

            // OPEN APP
            function openApp() {

              // ANDROID
              if (isAndroid) {

                window.location.href = deepLink;

                fallbackTimer = setTimeout(() => {
                  window.location.href = playStoreUrl;
                }, 2500);

              }

              // IOS
              else if (isiOS) {

                window.location.href = deepLink;

                fallbackTimer = setTimeout(() => {
                  window.location.href = appStoreUrl;
                }, 2000);

              }

              // OTHER DEVICES
              else {

                window.location.href = playStoreUrl;

              }
            }

            openApp();

          </script>

        </body>
        </html>
      `);

    } catch (error) {
      console.error("Scaffold QR error:", error);

      res.status(500).json({
        success: false,
        message: "Unable to process QR code",
      });
    }
  },
);

router.get(
  "/.well-known/apple-app-site-association",
  (req: Request, res: Response): any => {
    res.setHeader("Content-Type", "application/json");

    return res.json({
      applinks: {
        apps: [],
        details: [
          {
            appID: "6HW3GR477X.com.iOS.ScaffSnap",
            paths: [
              "/api/v1/projectManager/job/*",
              "/api/v1/projectManager/scaffold-qr"
            ],
          },
        ],
      },
    });
  },
);


export default router;