import QRCode from "qrcode";
import { Jimp } from "jimp";
import path from "path";
import { fileURLToPath } from "url";

const generateQRWithLogo = async () => {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);

  const qrText = "https://www.midfin360.com/app";
  const outputFile = path.join(__dirname, "qr_with_logo.png");
  const logoFile = path.join(__dirname, "logo.png");

  try {
    console.log("🔄 Generating QR code...");

    // Generate QR code as buffer at 4K resolution
    const qrBuffer = await QRCode.toBuffer(qrText, {
      errorCorrectionLevel: "H",
      width: 3840, // 4K resolution
      margin: 2,
      color: {
        dark: "#000000",
        light: "#FFFFFF",
      },
    });

    console.log("🔄 Loading images...");

    // Load images
    const qrImage = await Jimp.read(qrBuffer);
    const logo = await Jimp.read(logoFile);

    console.log("🔄 Resizing logo...");

    // Resize logo - larger for better visibility at 4K
    const qrWidth = qrImage.bitmap.width;
    const logoSize = Math.floor(qrWidth / 4); // Larger logo (1/4 instead of 1/5)
    await logo.resize({ w: logoSize, h: logoSize });

    console.log("🔄 Adding rounded corners to logo...");

    // Add border radius to logo (scaled for 4K)
    const radius = 80; // Scaled up from 20px for 4K resolution
    const logoWidth = logo.bitmap.width;
    const logoHeight = logo.bitmap.height;

    // Create a mask for rounded corners on logo
    logo.scan(0, 0, logoWidth, logoHeight, function (x, y, idx) {
      // Check if pixel is in corner radius area
      let inCorner = false;
      let cx, cy;

      // Top-left corner
      if (x < radius && y < radius) {
        cx = radius;
        cy = radius;
        inCorner = true;
      }
      // Top-right corner
      else if (x > logoWidth - radius && y < radius) {
        cx = logoWidth - radius;
        cy = radius;
        inCorner = true;
      }
      // Bottom-left corner
      else if (x < radius && y > logoHeight - radius) {
        cx = radius;
        cy = logoHeight - radius;
        inCorner = true;
      }
      // Bottom-right corner
      else if (x > logoWidth - radius && y > logoHeight - radius) {
        cx = logoWidth - radius;
        cy = logoHeight - radius;
        inCorner = true;
      }

      // If in corner, check distance from corner center
      if (inCorner) {
        const distance = Math.sqrt(Math.pow(x - cx, 2) + Math.pow(y - cy, 2));
        if (distance > radius) {
          // Make pixel transparent (outside radius)
          this.bitmap.data[idx + 3] = 0; // Alpha channel
        }
      }
    });

    // Calculate center position
    const x = Math.floor((qrWidth - logo.bitmap.width) / 2);
    const y = Math.floor((qrWidth - logo.bitmap.height) / 2);

    console.log("🔄 Creating white background...");

    // Create white background with rounded corners (scaled for 4K)
    const padding = 150; // Scaled up from 20px
    const bgWidth = logo.bitmap.width + padding;
    const bgHeight = logo.bitmap.height + padding;
    const bg = new Jimp({
      width: bgWidth,
      height: bgHeight,
      color: 0xffffffff,
    });

    // Add rounded corners to background
    const bgRadius = 220; // Scaled up from 25px for 4K
    bg.scan(0, 0, bgWidth, bgHeight, function (x, y, idx) {
      let inCorner = false;
      let cx, cy;

      if (x < bgRadius && y < bgRadius) {
        cx = bgRadius;
        cy = bgRadius;
        inCorner = true;
      } else if (x > bgWidth - bgRadius && y < bgRadius) {
        cx = bgWidth - bgRadius;
        cy = bgRadius;
        inCorner = true;
      } else if (x < bgRadius && y > bgHeight - bgRadius) {
        cx = bgRadius;
        cy = bgHeight - bgRadius;
        inCorner = true;
      } else if (x > bgWidth - bgRadius && y > bgHeight - bgRadius) {
        cx = bgWidth - bgRadius;
        cy = bgHeight - bgRadius;
        inCorner = true;
      }

      if (inCorner) {
        const distance = Math.sqrt(Math.pow(x - cx, 2) + Math.pow(y - cy, 2));
        if (distance > bgRadius) {
          this.bitmap.data[idx + 3] = 0;
        }
      }
    });

    console.log("🔄 Compositing images...");

    // Composite background and logo onto QR
    await qrImage.composite(bg, x - padding / 2, y - padding / 2);
    await qrImage.composite(logo, x, y);

    console.log("🔄 Compositing images...");

    // Composite background and logo onto QR
    await qrImage.composite(bg, x - padding / 2, y - padding / 2);
    await qrImage.composite(logo, x, y);

    console.log("🔄 Saving final image...");

    // Save
    await qrImage.write(outputFile);

    console.log(`✅ QR code with logo saved to: ${outputFile}`);
  } catch (err) {
    console.error("❌ Error occurred:");
    console.error("Message:", err.message);
    console.error("Stack:", err.stack);
  }
};

generateQRWithLogo();
