
import { patchVideo } from "https://compressbase.com/method-api/client.mjs";

const get = (id) => document.getElementById(id);

const videoInput = get("video");
const processButton = get("process");
const processLabel = get("process-label");
const downloadButton = get("download");
const statusText = get("status");

let outputUrl = null;

function setStatus(message) {
  statusText.textContent = message;
}

// Proses video
processButton.addEventListener("click", async () => {
  const file = videoInput.files[0];

  if (!file) {
    setStatus("Silakan pilih video terlebih dahulu.");
    return;
  }

  if (file.type !== "video/mp4") {
    setStatus("Gunakan file MP4.");
    return;
  }

  processButton.disabled = true;
  processLabel.textContent = "PROCESSING...";

  downloadButton.hidden = true;

  setStatus("Processing on your device...");

  try {
    const result = await patchVideo(file, {
      postingDevice: get("method").value,
      assetsBaseURL: "https://compressbase.com",

      onStatus: (message) => {
        setStatus(message);
      }
    });

    if (!(result instanceof Blob)) {
      throw new Error("API tidak mengembalikan hasil video Blob.");
    }

    if (outputUrl) {
      URL.revokeObjectURL(outputUrl);
    }

    outputUrl = URL.createObjectURL(result);

    downloadButton.href = outputUrl;

    downloadButton.download =
      file.name.replace(/\.mp4$/i, "") + "_quality_fps.mp4";

    downloadButton.hidden = false;

    setStatus("Ready. Your video stayed on this device.");

    processLabel.textContent = "PROCESS AGAIN";

  } catch (error) {
    console.error("CompressBase Error:", error);

    setStatus(error.message || "Processing failed.");

    processLabel.textContent = "TRY AGAIN";

  } finally {
    processButton.disabled = false;
  }
});

// Hapus hasil sebelumnya saat memilih video baru
videoInput.addEventListener("change", () => {
  if (outputUrl) {
    URL.revokeObjectURL(outputUrl);
    outputUrl = null;
  }

  downloadButton.hidden = true;
  setStatus("Video siap diproses.");

  processButton.disabled = false;
  processLabel.textContent = "PROCESS VIDEO";
});

// Bersihkan URL sementara
window.addEventListener("beforeunload", () => {
  if (outputUrl) {
    URL.revokeObjectURL(outputUrl);
  }
});
