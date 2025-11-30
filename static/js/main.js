const dropZone = document.getElementById("dropZone");
const fileInput = document.getElementById("fileInput");
const compressBtn = document.getElementById("compressBtn");
const downloadBtn = document.getElementById("downloadBtn");
const platformButtons = document.querySelectorAll(".platform-btn");
const algorithmSelect = document.getElementById("algorithmSelect");
const chartCanvas = document.getElementById("chart");

let chartInstance = null;
let selectedFile = null;
let selectedPlatform = "facebook";
let selectedAlgorithm = "deflate";

dropZone.addEventListener("click", () => fileInput.click());
dropZone.addEventListener("dragover", (e) => e.preventDefault());
dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  selectedFile = e.dataTransfer.files[0];
  updatePreview();
});

fileInput.addEventListener("change", (e) => {
  selectedFile = e.target.files[0];
  updatePreview();
});

algorithmSelect.addEventListener("change", (e) => {
  selectedAlgorithm = e.target.value;
});

function updatePreview() {
  if (selectedFile) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = document.getElementById("originalPreview");
      img.src = e.target.result;
      img.parentElement.classList.add("has-image");
    };
    reader.readAsDataURL(selectedFile);
  }
}

platformButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    platformButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    selectedPlatform = btn.dataset.platform;
  });
});

compressBtn.addEventListener("click", async () => {
  if (!selectedFile) {
    alert("Please upload an image first!");
    return;
  }

  const formData = new FormData();
  formData.append("image", selectedFile);
  formData.append("platform", selectedPlatform);
  formData.append("algorithm", selectedAlgorithm);

  compressBtn.textContent = "Compressing...";
  compressBtn.disabled = true;

  try {
    const res = await fetch("/compress", { method: "POST", body: formData });
    const data = await res.json();

    compressBtn.textContent = "🚀 Compress Image";
    compressBtn.disabled = false;

    if (data.error) {
      alert("Compression failed: " + data.error);
      return;
    }

    document.getElementById("originalSize").textContent = data.original_size + " MB";

    const compressedPreview = document.getElementById("compressedPreview");
    const compressedBox = compressedPreview.parentElement;

    if (selectedAlgorithm !== "both") {
      // Single algorithm
      const key = selectedAlgorithm;
      const result = data.results[key];
      if (result && result.path) {
        compressedPreview.src = result.path;
        compressedBox.classList.add("has-image");

        downloadBtn.href = result.path;
        downloadBtn.download = `compressed_${selectedFile.name}`;
        downloadBtn.style.display = "inline-block";
      }
    } else {
      // BOTH: show chart
      chartCanvas.style.display = "block";
      const deflate = data.results.deflate?.size || 0;
      const vp8 = data.results.vp8?.size || 0;

      if (chartInstance) chartInstance.destroy();

      chartInstance = new Chart(chartCanvas, {
        type: "bar",
        data: {
          labels: ["Deflate", "VP8 (WebP)"],
          datasets: [
            {
              label: "Compressed Size (MB)",
              data: [deflate, vp8],
              backgroundColor: ["#6c63ff", "#ff8fa3"]
            }
          ]
        },
        options: {
          plugins: {
            legend: { display: false },
            title: { display: true, text: "Compression Comparison" }
          },
          scales: { y: { beginAtZero: true } }
        }
      });

      // Show smaller image
      const smaller =
        deflate < vp8 ? data.results.deflate.path : data.results.vp8.path;
      compressedPreview.src = smaller;
      compressedBox.classList.add("has-image");

      downloadBtn.href = smaller;
      downloadBtn.download = `compressed_${selectedFile.name}`;
      downloadBtn.style.display = "inline-block";
    }

    // ✅ Reset after download
    downloadBtn.onclick = () => {
      resetUI();
    };

  } catch (err) {
    console.error(err);
    alert("Something went wrong: " + err.message);
    compressBtn.textContent = "🚀 Compress Image";
    compressBtn.disabled = false;
  }
});

// 🧹 Reset UI after download
function resetUI() {
  setTimeout(() => {
    // Clear file input
    fileInput.value = "";
    selectedFile = null;

    // Reset previews
    const origImg = document.getElementById("originalPreview");
    const compImg = document.getElementById("compressedPreview");
    const origBox = origImg.parentElement;
    const compBox = compImg.parentElement;

    origImg.src = "";
    compImg.src = "";
    origBox.classList.remove("has-image");
    compBox.classList.remove("has-image");

    // Reset text info
    document.getElementById("originalSize").textContent = "- MB";

    // Hide download button
    downloadBtn.style.display = "none";

    // Hide chart
    if (chartInstance) chartInstance.destroy();
    chartCanvas.style.display = "none";

    // Reset dropdown
    algorithmSelect.value = "deflate";
    selectedAlgorithm = "deflate";

    // Reset button
    compressBtn.textContent = "🚀 Compress Image";
    compressBtn.disabled = false;

    // Visual cue
    dropZone.classList.add("flash");
    setTimeout(() => dropZone.classList.remove("flash"), 700);
  }, 1200);
}
