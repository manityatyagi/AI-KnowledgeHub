import express from "express";
import ImageKit from "imagekit-nodejs";
import { Router as router } from "express";

const imagekit = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
});

express().router.get("/imagekit-auth", (req, res) => {
  const auth = imagekit.getAuthenticationParameters();
  res.json(auth);
});

module.exports = router;