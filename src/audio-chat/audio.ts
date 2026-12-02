import OpenAI from "openai";
import { createReadStream, writeFileSync } from "fs";

const openai = new OpenAI();

async function createTranscription() {
  const response = await openai.audio.transcriptions.create({
    file: createReadStream("Recording.m4a"),
    model: "whisper-1",
    language: "en",
  });

  console.log(response.text);
}

// createTranscription().catch((error) => {
//   console.error("Transcription failed:", error);
//   process.exitCode = 1;
// });

async function createTranslation() {
  const response = await openai.audio.translations.create({
    file: createReadStream("recordinghindi.m4a"),
    model: "whisper-1",
  });

  console.log(response.text);
}

// createTranslation().catch((error) => {
//   console.error("Translation failed:", error);
//   process.exitCode = 1;
// });

async function textToSpeech() {
  const response = await openai.audio.speech.create({
    input: "I am the night, I am vengeance, I am the dark knight. I am Batman.",
    model: "gpt-4o-mini-tts",
    voice: "cedar",
    instructions:
      "Please read the text in the voice of bruce wayne from the dark knight movie",
  });

  console.log(response);
  const buffer = Buffer.from(await response.arrayBuffer());
  writeFileSync("output2.mp3", buffer);
}

textToSpeech().catch((error) => {
  console.error("Text-to-speech failed:", error);
  process.exitCode = 1;
});
