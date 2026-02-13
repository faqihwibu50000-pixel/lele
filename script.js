// GANTI URL INI SETELAH DEPLOY BACKEND KE RENDER
const BACKEND_URL = 'https://web-production-df9fc.up.railway.app'; // Ganti dengan URL Render nanti

let selectedPlatform = 'youtube';
let downloadData = null;

// Platform selection
document.querySelectorAll('.platform-box').forEach(box => {
    box.addEventListener('click', function() {
        document.querySelectorAll('.platform-box').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        selectedPlatform = this.dataset.platform;
        updateStatusText();
    });
});

// Download button
document.getElementById('downloadBtn').addEventListener('click', handleDownload);

// Enter key support
document.getElementById('urlInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        handleDownload();
    }
});

function updateStatusText() {
    const statusText = document.getElementById('statusText');
    const platformNames = {
        youtube: 'YouTube',
        tiktok: 'TikTok',
        instagram: 'Instagram',
        spotify: 'Spotify'
    };
    statusText.textContent = `Pencet untuk download dari ${platformNames[selectedPlatform]}`;
}

async function handleDownload() {
    const url = document.getElementById('urlInput').value.trim();
    
    if (!url) {
        showError('Masukkan link terlebih dahulu!');
        return;
    }

    // Validate URL
    if (!isValidUrl(url)) {
        showError('Link tidak valid!');
        return;
    }

    // Hide previous results
    hideAll();
    document.getElementById('loading').classList.remove('hidden');

    try {
        const response = await fetch(`${BACKEND_URL}/download`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                url: url,
                platform: selectedPlatform
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Terjadi kesalahan');
        }

        downloadData = data;
        showPreview(data);

    } catch (error) {
        console.error('Error:', error);
        showError(error.message || 'Gagal mengunduh. Coba lagi!');
    } finally {
        document.getElementById('loading').classList.add('hidden');
    }
}

function showPreview(data) {
    const preview = document.getElementById('preview');
    const previewContent = document.getElementById('previewContent');
    
    let html = '<div class="info">';
    
    if (data.title) {
        html += `<h4>${data.title}</h4>`;
    }
    
    if (data.thumbnail) {
        html += `<img src="${data.thumbnail}" alt="Thumbnail">`;
    }
    
    if (data.duration) {
        html += `<p><strong>Durasi:</strong> ${data.duration}</p>`;
    }
    
    if (data.author) {
        html += `<p><strong>Channel:</strong> ${data.author}</p>`;
    }
    
    if (data.description) {
        const shortDesc = data.description.substring(0, 150) + '...';
        html += `<p><strong>Deskripsi:</strong> ${shortDesc}</p>`;
    }
    
    html += '</div>';
    
    previewContent.innerHTML = html;
    preview.classList.remove('hidden');
}

document.getElementById('downloadFinalBtn').addEventListener('click', async function() {
    if (!downloadData || !downloadData.download_url) {
        showError('Tidak ada file untuk didownload');
        return;
    }

    try {
        // Download file
        const link = document.createElement('a');
        link.href = downloadData.download_url;
        link.download = downloadData.filename || 'download';
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // Update status
        document.getElementById('statusText').textContent = 'Download dimulai! ✅';
        document.getElementById('statusText').style.background = '#d4edda';
        document.getElementById('statusText').style.color = '#155724';

    } catch (error) {
        showError('Gagal mendownload file');
    }
});

function isValidUrl(string) {
    try {
        const url = new URL(string);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch (_) {
        return false;
    }
}

function showError(message) {
    hideAll();
    const errorDiv = document.getElementById('error');
    errorDiv.textContent = message;
    errorDiv.classList.remove('hidden');
    
    setTimeout(() => {
        errorDiv.classList.add('hidden');
    }, 5000);
}

function hideAll() {
    document.getElementById('preview').classList.add('hidden');
    document.getElementById('error').classList.add('hidden');
    document.getElementById('loading').classList.add('hidden');
}

// Initialize
updateStatusText();