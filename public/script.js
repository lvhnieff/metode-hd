
import { patchVideo } from "https://compressbase.com/method-api/client.mjs";

const videoInput = document.getElementById("video");
const dropzone = document.getElementById("dropzone");
const filePreview = document.getElementById("file-preview");
const fileName = document.getElementById("file-name");
const fileSize = document.getElementById("file-size");
const removeFile = document.getElementById("remove-file");

const methodSelect = document.getElementById("method");
const processButton = document.getElementById("process");
const processLabel = document.getElementById("process-label");

const progressArea = document.getElementById("progress-area");
const statusPercent = document.getElementById("status-percent");
const progressBar = document.getElementById("progress-bar");
const statusText = document.getElementById("status");

const outputPreview = document.getElementById("output-preview");
const downloadButton = document.getElementById("download");
const resultArea = document.querySelector(".result");

let selectedFile = null;
let outputUrl = null;

function formatSize(bytes) {
  if (bytes < 1024 * 1024) {
    return (bytes / 1024).toFixed(1) + " KB";
  }

  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

function setStatus(message) {
  statusText.textContent = message;
}

function selectFile(file) {
  if (!file) return;

  if (!file.type.startsWith("video/")) {
    alert("Pilih file video terlebih dahulu.");
    return;
  }

  if (outputUrl) {
    URL.revokeObjectURL(outputUrl);
    outputUrl = null;
  }

  selectedFile = file;

  fileName.textContent = file.name;
  fileSize.textContent = formatSize(file.size);

  filePreview.hidden = false;
  progressArea.hidden = true;

  if (resultArea) resultArea.hidden = true;

  processButton.disabled = false;
  processLabel.textContent = "PROCESS VIDEO";

  downloadButton.removeAttribute("href");
  outputPreview.removeAttribute("src");
  outputPreview.load();
}

videoInput.addEventListener("change", () => {
  selectFile(videoInput.files[0]);
});

removeFile.addEventListener("click", () => {
  selectedFile = null;
  videoInput.value = "";

  filePreview.hidden = true;
  progressArea.hidden = true;

  if (resultArea) resultArea.hidden = true;

  processButton.disabled = true;

  if (outputUrl) {
    URL.revokeObjectURL(outputUrl);
    outputUrl = null;
  }
});

dropzone.addEventListener("dragover", (event) => {
  event.preventDefault();
  dropzone.classList.add("dragover");
});

dropzone.addEventListener("dragleave", () => {
  dropzone.classList.remove("dragover");
});

dropzone.addEventListener("drop", (event) => {
  event.preventDefault();
  dropzone.classList.remove("dragover");

  const file = event.dataTransfer.files[0];
  selectFile(file);
});

processButton.addEventListener("click", async () => {
  if (!selectedFile) {
    alert("Silakan pilih video terlebih dahulu.");
    return;
  }

  const methodValue = methodSelect.value;

  if (!methodValue) {
    alert("Silakan pilih metode terlebih dahulu.");
    return;
  }

  processButton.disabled = true;
  processLabel.textContent = "PROCESSING...";

  progressArea.hidden = false;

  statusPercent.textContent = "...";
  progressBar.style.width = "10%";

  if (resultArea) resultArea.hidden = true;

  setStatus("Menghubungkan ke CompressBase...");

  try {
    const result = await patchVideo(selectedFile, {
      postingDevice: methodValue,
      assetsBaseURL: "https://compressbase.com",

      onStatus: (message) => {
        setStatus(String(message));
      }
    });

    let outputBlob = null;
    let resultUrl = null;

    if (result instanceof Blob) {
      outputBlob = result;
    } else if (result?.blob instanceof Blob) {
      outputBlob = result.blob;
    } else if (result?.file instanceof Blob) {
      outputBlob = result.file;
    } else if (typeof result === "string") {
      resultUrl = result;
    } else if (result?.url) {
      resultUrl = result.url;
    } else if (result?.downloadUrl) {
      resultUrl = result.downloadUrl;
    }

    if (outputBlob) {
      outputUrl = URL.createObjectURL(outputBlob);
      resultUrl = outputUrl;
    }

    if (!resultUrl) {
      throw new Error(
        "Hasil video tidak ditemukan. Periksa format hasil dari API."
      );
    }

    outputPreview.src = resultUrl;
    outputPreview.load();

    downloadButton.href = resultUrl;
    downloadButton.download = "hann-hd-result.mp4";

    if (resultArea) resultArea.hidden = false;

    progressBar.style.width = "100%";
    statusPercent.textContent = "100%";

    setStatus("Video berhasil diproses.");

    processLabel.textContent = "PROCESS AGAIN";

  } catch (error) {
    console.error("CompressBase error:", error);

    setStatus(
      error?.message || "Terjadi kesalahan saat memproses video."
    );

    statusPercent.textContent = "ERROR";
    progressBar.style.width = "0%";

    processLabel.textContent = "TRY AGAIN";

  } finally {
    processButton.disabled = false;
  }
});

window.addEventListener("beforeunload", () => {
  if (outputUrl) {
    URL.revokeObjectURL(outputUrl);
  }
});
