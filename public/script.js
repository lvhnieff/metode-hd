
import { patchVideo } from "https://compressbase.com/method-api/client.mjs";

const get = (id) => document.getElementById(id);

const videoInput = get("video");
const dropzone = get("dropzone");
const filePreview = get("file-preview");
const fileName = get("file-name");
const fileSize = get("file-size");
const removeFile = get("remove-file");

const method = get("method");
const processButton = get("process");
const processLabel = get("process-label");

const progressArea = get("progress-area");
const statusPercent = get("status-percent");
const progressBar = get("progress-bar");
const status = get("status");

const outputPreview = get("output-preview");
const download = get("download");
const resultArea = document.querySelector(".result");

let selectedFile = null;
let outputUrl = null;

function formatSize(bytes) {
  return bytes >= 1024 * 1024
    ? (bytes / 1024 / 1024).toFixed(2) + " MB"
    : (bytes / 1024).toFixed(1) + " KB";
}

function clearResult() {
  if (outputUrl) {
    URL.revokeObjectURL(outputUrl);
    outputUrl = null;
  }

  download.hidden = true;
  download.removeAttribute("href");

  if (outputPreview) {
    outputPreview.removeAttribute("src");
    outputPreview.load();
  }

  if (resultArea) resultArea.hidden = true;
}

function selectFile(file) {
  if (!file) return;

  const isMP4 =
    file.type === "video/mp4" ||
    file.name.toLowerCase().endsWith(".mp4");

  if (!isMP4) {
    alert("Silakan pilih video berformat MP4.");
    return;
  }

  selectedFile = file;
  clearResult();

  fileName.textContent = file.name;
  fileSize.textContent = formatSize(file.size);

  filePreview.hidden = false;
  progressArea.hidden = true;

  processButton.disabled = false;
  processLabel.textContent = "PROCESS VIDEO";

  status.textContent = "Video siap diproses.";
}

// Upload melalui file picker
videoInput.addEventListener("change", () => {
  selectFile(videoInput.files[0]);
});

// Drag and drop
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

// Hapus video
removeFile.addEventListener("click", (event) => {
  event.preventDefault();
  event.stopPropagation();

  selectedFile = null;
  videoInput.value = "";

  filePreview.hidden = true;
  progressArea.hidden = true;

  clearResult();

  processButton.disabled = true;
  processLabel.textContent = "PROCESS VIDEO";

  status.textContent = "Belum ada video dipilih.";
});

// Proses video CompressBase
processButton.addEventListener("click", async () => {
  if (!selectedFile) {
    alert("Pilih video terlebih dahulu.");
    return;
  }

  processButton.disabled = true;
  processLabel.textContent = "PROCESSING...";

  download.hidden = true;
  progressArea.hidden = false;

  statusPercent.textContent = "...";
  progressBar.style.width = "5%";

  status.textContent = "Processing on your device...";

  try {
    const result = await patchVideo(selectedFile, {
      postingDevice: method.value,
      assetsBaseURL: "https://compressbase.com",

      onStatus: (message) => {
        status.textContent = message;
      }
    });

    if (!(result instanceof Blob)) {
      throw new Error("Hasil video tidak valid.");
    }

    clearResult();

    outputUrl = URL.createObjectURL(result);

    download.href = outputUrl;
    download.download =
      selectedFile.name.replace(/\.mp4$/i, "") +
      "_quality_fps.mp4";

    download.hidden = false;

    if (outputPreview) {
      outputPreview.src = outputUrl;
      outputPreview.load();
    }

    if (resultArea) {
      resultArea.hidden = false;
    }

    progressBar.style.width = "100%";
    statusPercent.textContent = "100%";

    status.textContent =
      "Ready. Your video stayed on this device.";

    processLabel.textContent = "PROCESS AGAIN";

  } catch (error) {
    console.error("CompressBase Error:", error);

    statusPercent.textContent = "ERROR";
    progressBar.style.width = "0%";

    status.textContent =
      error.message || "Processing failed.";

    processLabel.textContent = "TRY AGAIN";

  } finally {
    processButton.disabled = false;
  }
});

// Bersihkan URL sementara
window.addEventListener("beforeunload", () => {
  if (outputUrl) {
    URL.revokeObjectURL(outputUrl);
  }
});
