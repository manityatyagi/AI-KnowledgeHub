// import express from 'express';
// import ImageKit from 'imagekit';

// const router = express.Router();

// const imagekit = new ImageKit({
//     publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
//     privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
//     urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT
// });

// router.get('/auth', (req, res) => {
//     try {
//         if (!process.env.IMAGEKIT_PUBLIC_KEY || !process.env.IMAGEKIT_PRIVATE_KEY || !process.env.IMAGEKIT_URL_ENDPOINT) {
//             return res.status(500).json({ message: 'ImageKit environment variables are not set' });
//         }
//         const auth = imagekit.getAuthenticationParameters();
//         return res.status(200).json({
//             ...auth,
//             message: "Success",
//             urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT
//         });
//     } catch (error) {
//         console.error('ImageKit auth error:', error.message);
//         return res.status(500).json({ message: 'Failed to generate ImageKit auth' });
//     }
// });

// export default router;
