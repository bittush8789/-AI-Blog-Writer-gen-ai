const BASE_URL = 'http://localhost:8000/api';

async function request(path, options = {}) {
    const token = localStorage.getItem('token');
    
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    const config = {
        ...options,
        headers,
    };
    
    try {
        const response = await fetch(`${BASE_URL}${path}`, config);
        
        if (response.status === 401) {
            // Access token expired, flush local storage and redirect to login
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            if (!window.location.hash.startsWith('#login') && !window.location.hash.startsWith('#register')) {
                window.location.hash = '#login';
            }
            throw new Error('Session expired. Please log in again.');
        }
        
        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.detail || `Network error. Code: ${response.status}`);
        }
        
        return response;
    } catch (error) {
        console.error('API request error:', error);
        throw error;
    }
}

export const api = {
    async get(path) {
        const res = await request(path, { method: 'GET' });
        return res.json();
    },
    
    async post(path, body) {
        const res = await request(path, {
            method: 'POST',
            body: JSON.stringify(body)
        });
        return res.json();
    },
    
    async put(path, body) {
        const res = await request(path, {
            method: 'PUT',
            body: JSON.stringify(body)
        });
        return res.json();
    },
    
    async delete(path) {
        await request(path, { method: 'DELETE' });
        return true;
    },
    
    // Core file downloader with full header-filename extraction support
    async download(path) {
        const res = await request(path, { method: 'GET' });
        const blob = await res.blob();
        
        let filename = 'blog_export';
        const disposition = res.headers.get('Content-Disposition');
        if (disposition && disposition.indexOf('attachment') !== -1) {
            const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
            const matches = filenameRegex.exec(disposition);
            if (matches != null && matches[1]) { 
                filename = matches[1].replace(/['"]/g, '');
            }
        }
        
        // Trigger client-side click downloads
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        
        // Clean up memory
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    }
};
export default api;
