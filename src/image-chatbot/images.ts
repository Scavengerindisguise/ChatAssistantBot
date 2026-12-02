import OpenAI, { toFile } from "openai";
import { writeFileSync, createReadStream } from "fs";

const openai = new OpenAI();

async function generateImage() {
  const response = await openai.images.generate({
    prompt:
      "A image of howard roark from the fountainhead as described in the book. he is described as extremely masculine but not conventionally good looking",
    model: "gpt-image-2.5-flare",
    size: "1024x1024",
    quality: "medium",
    n: 1,
  });
  if (response.data) {
    const rawImage = response.data[0].b64_json;
    if (rawImage) {
      writeFileSync("howard_roark.png", Buffer.from(rawImage, "base64"));
    }
  }
  console.log(response);
}

// generateImage().catch((error) => {
//   console.error("Image generation failed:", error);
//   process.exitCode = 1;
// });

async function editGeneratedImage() {
  const image = await toFile(
    createReadStream("howard_roark.png"),
    "howard_roark.png",
    { type: "image/png" },
  );
  const response = await openai.images.edit({
    model: "gpt-image-2.5-flare",
    image: image,
    prompt: "Create a different variation of howard roark",
    size: "1024x1024",
  });
  if (response.data) {
    const rawImage = response.data[0].b64_json;
    if (rawImage) {
      writeFileSync("howared_roark_2.png", Buffer.from(rawImage, "base64"));
    }
  }
}

editGeneratedImage().catch((error) => {
  console.error("Image generation failed:", error);
  process.exitCode = 1;
});
