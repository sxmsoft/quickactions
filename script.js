// Global variables
let currentTool = 'resize';
let resizeImage = null;
let compressImage = null;
let editorImage = null;
let originalFile = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initResizeTool();
    initCompressTool();
    initEditorTool();
});

// Navigation
function initNavigation() {
    const navBtns = document.querySelectorAll('.nav-btn');
    const toolContainers = document.querySelectorAll('.tool-container');

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tool = btn.dataset.tool;
            
            // Update active states
            navBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Show active tool
            toolContainers.forEach(container => {
                container.classList.remove('active');
            });
            document.getElementById(`${tool}-tool`).classList.add('active');

            currentTool = tool;
        });
    });
}

// ===== RESIZE TOOL =====
function initResizeTool() {
    const uploadArea = document.getElementById('resize-upload');
    const fileInput = document.getElementById('resize-input');
    const previewArea = document.getElementById('resize-preview');
    const previewImage = document.getElementById('resize-image');
    const widthInput = document.getElementById('resize-width');
    const heightInput = document.getElementById('resize-height');
    const aspectCheckbox = document.getElementById('resize-aspect');
    const downloadBtn = document.getElementById('resize-download');
    const resetBtn = document.getElementById('resize-reset');

    let aspectRatio = 1;

    // Click to upload
    uploadArea.addEventListener('click', () => fileInput.click());

    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            handleResizeImage(file);
        }
    });

    // File input change
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            handleResizeImage(file);
        }
    });

    // Handle image upload
    function handleResizeImage(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                resizeImage = img;
                aspectRatio = img.width / img.height;
                
                previewImage.src = e.target.result;
                widthInput.value = img.width;
                heightInput.value = img.height;
                
                uploadArea.style.display = 'none';
                previewArea.classList.remove('hidden');
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    // Aspect ratio lock
    widthInput.addEventListener('input', () => {
        if (aspectCheckbox.checked) {
            heightInput.value = Math.round(widthInput.value / aspectRatio);
        }
    });

    heightInput.addEventListener('input', () => {
        if (aspectCheckbox.checked) {
            widthInput.value = Math.round(heightInput.value * aspectRatio);
        }
    });

    // Download
    downloadBtn.addEventListener('click', () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = parseInt(widthInput.value);
        canvas.height = parseInt(heightInput.value);
        
        ctx.drawImage(resizeImage, 0, 0, canvas.width, canvas.height);
        
        canvas.toBlob((blob) => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `resized-${canvas.width}x${canvas.height}.png`;
            a.click();
            URL.revokeObjectURL(url);
        });
    });

    // Reset
    resetBtn.addEventListener('click', () => {
        uploadArea.style.display = 'block';
        previewArea.classList.add('hidden');
        fileInput.value = '';
        resizeImage = null;
    });
}

// ===== COMPRESS TOOL =====
function initCompressTool() {
    const uploadArea = document.getElementById('compress-upload');
    const fileInput = document.getElementById('compress-input');
    const previewArea = document.getElementById('compress-preview');
    const previewImage = document.getElementById('compress-image');
    const qualityInput = document.getElementById('compress-quality');
    const qualityValue = document.getElementById('quality-value');
    const originalSizeEl = document.getElementById('original-size');
    const compressedSizeEl = document.getElementById('compressed-size');
    const downloadBtn = document.getElementById('compress-download');
    const resetBtn = document.getElementById('compress-reset');

    let originalSize = 0;
    let compressedBlob = null;

    // Click to upload
    uploadArea.addEventListener('click', () => fileInput.click());

    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            handleCompressImage(file);
        }
    });

    // File input change
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            handleCompressImage(file);
        }
    });

    // Handle image upload
    function handleCompressImage(file) {
        originalFile = file;
        originalSize = file.size;
        originalSizeEl.textContent = formatFileSize(originalSize);

        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                compressImage = img;
                previewImage.src = e.target.result;
                
                uploadArea.style.display = 'none';
                previewArea.classList.remove('hidden');
                
                updateCompression();
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    // Quality slider
    qualityInput.addEventListener('input', () => {
        qualityValue.textContent = qualityInput.value;
        updateCompression();
    });

    // Update compression
    function updateCompression() {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = compressImage.width;
        canvas.height = compressImage.height;
        
        ctx.drawImage(compressImage, 0, 0);
        
        canvas.toBlob((blob) => {
            compressedBlob = blob;
            compressedSizeEl.textContent = formatFileSize(blob.size);
        }, 'image/jpeg', qualityInput.value / 100);
    }

    // Download
    downloadBtn.addEventListener('click', () => {
        if (compressedBlob) {
            const url = URL.createObjectURL(compressedBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `compressed-q${qualityInput.value}.jpg`;
            a.click();
            URL.revokeObjectURL(url);
        }
    });

    // Reset
    resetBtn.addEventListener('click', () => {
        uploadArea.style.display = 'block';
        previewArea.classList.add('hidden');
        fileInput.value = '';
        compressImage = null;
        compressedBlob = null;
        qualityInput.value = 80;
        qualityValue.textContent = '80';
    });
}

// ===== EDITOR TOOL =====
function initEditorTool() {
    const uploadArea = document.getElementById('editor-upload');
    const fileInput = document.getElementById('editor-input');
    const previewArea = document.getElementById('editor-preview');
    const canvas = document.getElementById('editor-canvas');
    const ctx = canvas.getContext('2d');
    const brightnessInput = document.getElementById('editor-brightness');
    const brightnessValue = document.getElementById('brightness-value');
    const contrastInput = document.getElementById('editor-contrast');
    const contrastValue = document.getElementById('contrast-value');
    const grayscaleCheckbox = document.getElementById('editor-grayscale');
    const downloadBtn = document.getElementById('editor-download');
    const resetBtn = document.getElementById('editor-reset');

    // Click to upload
    uploadArea.addEventListener('click', () => fileInput.click());

    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            handleEditorImage(file);
        }
    });

    // File input change
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            handleEditorImage(file);
        }
    });

    // Handle image upload
    function handleEditorImage(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                editorImage = img;
                
                // Set canvas size
                const maxSize = 800;
                let width = img.width;
                let height = img.height;
                
                if (width > maxSize || height > maxSize) {
                    if (width > height) {
                        height = (height / width) * maxSize;
                        width = maxSize;
                    } else {
                        width = (width / height) * maxSize;
                        height = maxSize;
                    }
                }
                
                canvas.width = width;
                canvas.height = height;
                
                uploadArea.style.display = 'none';
                previewArea.classList.remove('hidden');
                
                applyFilters();
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    // Apply filters
    function applyFilters() {
        if (!editorImage) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const brightness = brightnessInput.value;
        const contrast = contrastInput.value;
        const grayscale = grayscaleCheckbox.checked;
        
        let filters = `brightness(${brightness}%) contrast(${contrast}%)`;
        if (grayscale) {
            filters += ' grayscale(100%)';
        }
        
        ctx.filter = filters;
        ctx.drawImage(editorImage, 0, 0, canvas.width, canvas.height);
        ctx.filter = 'none';
    }

    // Event listeners
    brightnessInput.addEventListener('input', () => {
        brightnessValue.textContent = brightnessInput.value;
        applyFilters();
    });

    contrastInput.addEventListener('input', () => {
        contrastValue.textContent = contrastInput.value;
        applyFilters();
    });

    grayscaleCheckbox.addEventListener('change', applyFilters);

    // Download
    downloadBtn.addEventListener('click', () => {
        canvas.toBlob((blob) => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'edited-image.png';
            a.click();
            URL.revokeObjectURL(url);
        });
    });

    // Reset
    resetBtn.addEventListener('click', () => {
        uploadArea.style.display = 'block';
        previewArea.classList.add('hidden');
        fileInput.value = '';
        editorImage = null;
        brightnessInput.value = 100;
        brightnessValue.textContent = '100';
        contrastInput.value = 100;
        contrastValue.textContent = '100';
        grayscaleCheckbox.checked = false;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    });
}

// Helper function
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}
